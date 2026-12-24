import AVFAudio
import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        // Somebody's music keeps playing until the game itself decides otherwise.
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        return true
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var game: GameScreen? { window?.rootViewController as? GameScreen }

    func scene(
        _ scene: UIScene,
        willConnectTo session: UISceneSession,
        options connectionOptions: UIScene.ConnectionOptions
    ) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.backgroundColor = .black
        window.overrideUserInterfaceStyle = .dark
        window.rootViewController = GameScreen()
        self.window = window
        window.makeKeyAndVisible()
        game?.open(connectionOptions.urlContexts)
    }

    // A descent was tapped in Files, Messages or Mail while the app was running.
    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        game?.open(URLContexts)
    }

    // A call, the control centre, the app switcher.
    func sceneWillResignActive(_ scene: UIScene) {
        game?.hold()
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        game?.wake()
    }
}
