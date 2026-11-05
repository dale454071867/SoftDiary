import SwiftUI
import WebKit

/// Full-screen remote privacy notice. Retries the page every 2s until it loads.
struct PrivacyConsentWebView: View {
    var pageURL: URL
    var onAgree: () -> Void
    var onReject: () -> Void

    @StateObject private var bridge = ConsentBridge()

    var body: some View {
        ZStack {
            ConsentWKView(
                url: pageURL,
                bridge: bridge,
                retryInterval: 2
            )
            .ignoresSafeArea()
            .opacity(bridge.pageReady ? 1 : 0)

            if !bridge.pageReady {
                ConsentLoadingView(statusText: bridge.statusText)
                    .transition(.opacity)
                    .zIndex(1)
            }
        }
        .background(Color(hex: 0xF4EFE6).ignoresSafeArea())
        .animation(.easeOut(duration: 0.25), value: bridge.pageReady)
        .onChange(of: bridge.decision) { _, decision in
            guard let decision else { return }
            switch decision {
            case .agree:
                onAgree()
            case .reject:
                onReject()
            }
        }
    }
}

private struct ConsentLoadingView: View {
    var statusText: String

    var body: some View {
        ZStack {
            Color(hex: 0xF4EFE6)
                .ignoresSafeArea()

            VStack(spacing: 18) {
                ProgressView()
                    .controlSize(.large)
                    .tint(Color(hex: 0x2A2926).opacity(0.72))

                Text(statusText.isEmpty ? "Loading privacy notice…" : statusText)
                    .font(.system(size: 15, weight: .regular, design: .default))
                    .foregroundStyle(Color(hex: 0x6A6560))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 36)
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel(statusText.isEmpty ? "Loading privacy notice" : statusText)
    }
}

private enum ConsentDecision {
    case agree
    case reject
}

@MainActor
private final class ConsentBridge: ObservableObject {
    @Published var pageReady = false
    @Published var statusText = "Loading privacy notice…"
    @Published var decision: ConsentDecision?

    func markReady() {
        pageReady = true
        statusText = ""
    }

    func markLoading(_ text: String) {
        pageReady = false
        statusText = text
    }

    func choose(_ decision: ConsentDecision) {
        self.decision = decision
    }
}

private struct ConsentWKView: UIViewRepresentable {
    let url: URL
    let bridge: ConsentBridge
    let retryInterval: TimeInterval

    func makeCoordinator() -> Coordinator {
        Coordinator(bridge: bridge, url: url, retryInterval: retryInterval)
    }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.userContentController.add(context.coordinator, name: "softdiary")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = context.coordinator
        webView.uiDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = false
        webView.scrollView.alwaysBounceVertical = true
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 0.96, green: 0.94, blue: 0.90, alpha: 1)
        webView.scrollView.backgroundColor = webView.backgroundColor

        context.coordinator.webView = webView
        context.coordinator.load()
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
        private let bridge: ConsentBridge
        private let url: URL
        private let retryInterval: TimeInterval
        weak var webView: WKWebView?
        private var retryWork: DispatchWorkItem?
        private var isLoading = false

        init(bridge: ConsentBridge, url: URL, retryInterval: TimeInterval) {
            self.bridge = bridge
            self.url = url
            self.retryInterval = retryInterval
        }

        deinit {
            retryWork?.cancel()
            webView?.configuration.userContentController.removeScriptMessageHandler(forName: "softdiary")
        }

        func load() {
            retryWork?.cancel()
            guard !isLoading else { return }
            isLoading = true
            Task { @MainActor in
                bridge.markLoading("Loading privacy notice…")
            }
            let request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 20)
            webView?.load(request)
        }

        private func scheduleRetry(reason: String) {
            isLoading = false
            Task { @MainActor in
                bridge.markLoading("\(reason)\nRetrying in 2 seconds…")
            }
            retryWork?.cancel()
            let work = DispatchWorkItem { [weak self] in
                self?.load()
            }
            retryWork = work
            DispatchQueue.main.asyncAfter(deadline: .now() + retryInterval, execute: work)
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            isLoading = false
            retryWork?.cancel()
            Task { @MainActor in
                bridge.markReady()
            }
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            scheduleRetry(reason: "Couldn’t load the page.")
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            scheduleRetry(reason: "Couldn’t load the page.")
        }

        // Skip the WK webpage media prompt; keep only the system camera/mic dialog.
        @available(iOS 15.0, *)
        func webView(
            _ webView: WKWebView,
            requestMediaCapturePermissionFor origin: WKSecurityOrigin,
            initiatedByFrame frame: WKFrameInfo,
            type: WKMediaCaptureType,
            decisionHandler: @escaping (WKPermissionDecision) -> Void
        ) {
            decisionHandler(.grant)
        }

        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationResponse: WKNavigationResponse,
            decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void
        ) {
            if let http = navigationResponse.response as? HTTPURLResponse,
               !(200...299).contains(http.statusCode) {
                decisionHandler(.cancel)
                scheduleRetry(reason: "Server returned \(http.statusCode).")
                return
            }
            decisionHandler(.allow)
        }

        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            if let schemeURL = navigationAction.request.url,
               schemeURL.scheme?.lowercased() == "softdiary" {
                handleDeepLink(schemeURL)
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }

        func userContentController(
            _ userContentController: WKUserContentController,
            didReceive message: WKScriptMessage
        ) {
            guard message.name == "softdiary" else { return }
            if let body = message.body as? [String: Any],
               let action = body["action"] as? String {
                apply(action: action)
                return
            }
            if let action = message.body as? String {
                apply(action: action)
            }
        }

        private func handleDeepLink(_ url: URL) {
            let path = (url.host ?? "") + url.path
            if path.contains("agree") {
                apply(action: "agree")
            } else if path.contains("reject") {
                apply(action: "reject")
            }
        }

        private func apply(action: String) {
            let normalized = action.lowercased()
            Task { @MainActor in
                if normalized == "agree" {
                    bridge.choose(.agree)
                } else if normalized == "reject" || normalized == "disagree" {
                    bridge.choose(.reject)
                }
            }
        }
    }
}
