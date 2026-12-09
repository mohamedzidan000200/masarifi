import SwiftUI

@main
struct MasarifiApp: App {
    var body: some Scene {
        WindowGroup {
            MasarifiWebView()
                .ignoresSafeArea(.container, edges: .bottom)
        }
    }
}
