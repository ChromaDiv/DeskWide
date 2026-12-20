import SwiftUI
import SafariServices

let extensionID = "com.mymaclab.deskwide.extension"

@main
struct DeskWideApp: App {
    var body: some Scene {
        Window("DeskWide", id: "main") { SetupView() }
            .windowResizability(.contentSize)
    }
}

struct SetupView: View {
    var body: some View {
        VStack(spacing: 14) {
            Image(nsImage: NSApp.applicationIconImage).resizable().frame(width: 88, height: 88)
            Text("DeskWide").font(.title.weight(.semibold))
            Text("Turn on DeskWide in Safari’s Extensions settings, then allow it on the sites you watch.\nPress ⌥⇧Z to zoom a video to fill the screen, ⌥⇧X to stretch it, and hold ⌘, ⇧ or ⌥ while scrolling to fine‑tune.")
                .multilineTextAlignment(.center).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
            Button("Open Safari Extensions Settings") {
                SFSafariApplication.showPreferencesForExtension(withIdentifier: extensionID) { _ in
                    DispatchQueue.main.async { NSApp.terminate(nil) }
                }
            }
            .keyboardShortcut(.defaultAction).controlSize(.large)
        }
        .padding(28).frame(width: 420)
    }
}
