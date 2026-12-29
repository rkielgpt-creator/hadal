import CoreHaptics
import GameController

/// What a blow, a parry or a bell feels like in the hand. With a controller connected its own motors are used instead.
@MainActor
final class Feel {
    /// One moment of a pattern. `hold` 0 is a tap; anything longer is a rumble that dies away.
    private struct Beat {
        let at: TimeInterval
        let hold: TimeInterval
        let strength: Float
        let edge: Float
        init(_ at: TimeInterval, _ hold: TimeInterval, _ strength: Float, _ edge: Float) {
            self.at = at
            self.hold = hold
            self.strength = strength
            self.edge = edge
        }
    }

    private static let patterns: [String: [Beat]] = [
        "tap": [Beat(0, 0, 0.4, 0.6)],
        "hit": [Beat(0, 0, 0.75, 0.55), Beat(0.01, 0.06, 0.4, 0.3)],
        "heavy": [Beat(0, 0, 1, 0.35), Beat(0.01, 0.2, 0.8, 0.12)],
        "hurt": [Beat(0, 0, 1, 0.8), Beat(0.02, 0.26, 0.75, 0.2)],
        "parry": [Beat(0, 0, 1, 1), Beat(0.05, 0, 0.7, 1), Beat(0.05, 0.38, 0.35, 0.95)],
        "riposte": [Beat(0, 0, 0.8, 0.9), Beat(0.12, 0, 1, 0.3), Beat(0.13, 0.3, 0.8, 0.1)],
        "kill": [Beat(0, 0, 0.9, 0.3), Beat(0.14, 0.35, 0.45, 0.1)],
        "kindle": [Beat(0, 0.3, 0.25, 0.2), Beat(0.25, 0.4, 0.5, 0.3), Beat(0.6, 0, 0.9, 0.7), Beat(0.6, 0.7, 0.45, 0.25)],
        "lit": [Beat(0, 0, 0.4, 0.3), Beat(0.12, 0, 0.25, 0.2)],
        "bell": [Beat(0, 0, 1, 0.5), Beat(0.01, 1.2, 0.7, 0.05)],
        "felled": [Beat(0, 0, 1, 0.4), Beat(0.02, 0.5, 0.9, 0.1), Beat(0.7, 0, 0.6, 0.2), Beat(0.72, 1.4, 0.5, 0.05)],
        "death": [Beat(0, 0, 1, 0.2), Beat(0.18, 0, 0.6, 0.1), Beat(1, 0, 0.7, 0.15), Beat(1.18, 0, 0.4, 0.1), Beat(2.2, 0, 0.35, 0.1)],
    ]

    private var phone: CHHapticEngine?
    private var pad: CHHapticEngine?
    private weak var padOwner: GCController?

    func play(_ kind: String, power: Float) {
        guard let beats = Feel.patterns[kind] else { return }
        play(beats.map { Beat($0.at, $0.hold, min(1, $0.strength * power), $0.edge) })
    }

    /// The web's vibrate(): on, off, on… in milliseconds.
    func buzz(_ list: [Double]) {
        var at = 0.0
        var beats: [Beat] = []
        for (i, ms) in list.prefix(24).enumerated() {
            let seconds = min(max(ms, 0), 2000) / 1000
            if i % 2 == 0, seconds > 0 {
                beats.append(Beat(at, seconds < 0.035 ? 0 : seconds, 0.6, 0.45))
            }
            at += seconds
        }
        play(beats)
    }

    private func play(_ beats: [Beat]) {
        guard !beats.isEmpty, let engine = engine() else { return }
        do {
            var events: [CHHapticEvent] = []
            var curves: [CHHapticParameterCurve] = []
            for beat in beats {
                let shape = [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: beat.strength),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: beat.edge),
                ]
                if beat.hold == 0 {
                    events.append(CHHapticEvent(eventType: .hapticTransient, parameters: shape, relativeTime: beat.at))
                } else {
                    let fade = CHHapticEventParameter(parameterID: .releaseTime, value: Float(beat.hold * 0.6))
                    events.append(
                        CHHapticEvent(eventType: .hapticContinuous, parameters: shape + [fade], relativeTime: beat.at, duration: beat.hold)
                    )
                }
            }
            if let last = beats.last, last.hold > 0.25 {
                curves.append(
                    CHHapticParameterCurve(
                        parameterID: .hapticIntensityControl,
                        controlPoints: [
                            CHHapticParameterCurve.ControlPoint(relativeTime: 0, value: 1),
                            CHHapticParameterCurve.ControlPoint(relativeTime: last.hold, value: 0),
                        ],
                        relativeTime: last.at
                    )
                )
            }
            let pattern = try CHHapticPattern(events: events, parameterCurves: curves)
            try engine.start()
            try engine.makePlayer(with: pattern).start(atTime: CHHapticTimeImmediate)
        } catch {
            // no haptics is never a reason to stop the game
        }
    }

    private func engine() -> CHHapticEngine? {
        if let controller = GCController.current {
            if padOwner !== controller {
                padOwner = controller
                pad = controller.haptics?.createEngine(withLocality: .default)
                pad?.isAutoShutdownEnabled = true
            }
            return pad
        }
        padOwner = nil
        pad = nil
        if phone == nil, CHHapticEngine.capabilitiesForHardware().supportsHaptics {
            phone = try? CHHapticEngine()
            phone?.playsHapticsOnly = true
            phone?.isAutoShutdownEnabled = true
        }
        return phone
    }
}
