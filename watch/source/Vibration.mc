import Toybox.Attention;
import Toybox.Lang;

// The only place that alerts the user. The app never plays a tone.
module Vibration {
    function restEndsSoon() as Void {
        Attention.vibrate([new Attention.VibeProfile(50, 400)] as Array<Attention.VibeProfile>);
    }

    function restOver() as Void {
        Attention.vibrate([
            new Attention.VibeProfile(100, 700),
            new Attention.VibeProfile(0, 250),
            new Attention.VibeProfile(100, 700),
            new Attention.VibeProfile(0, 250),
            new Attention.VibeProfile(100, 700)
        ] as Array<Attention.VibeProfile>);
    }
}
