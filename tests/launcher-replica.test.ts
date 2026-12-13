import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
    formatPlaytime,
    LAUNCHER_LANGUAGES,
    LAUNCHER_THEMES,
    launcherLanguageHref,
    notificationKind,
    themeStyle,
} from "../src/lib/launcherReplica.ts";

describe("LAUNCHER_LANGUAGES", () => {
    it("lists the eight app languages in their real order", () => {
        assert.equal(LAUNCHER_LANGUAGES.length, 8);
        assert.deepEqual(
            LAUNCHER_LANGUAGES.map(language => language.label),
            ["Español", "English", "Català", "Euskera", "Galego", "Português", "Valencià", "Français"],
        );
        assert.deepEqual(
            LAUNCHER_LANGUAGES.map(language => language.locale),
            ["es", "en", null, null, null, "pt", null, "fr"],
        );
    });
});

describe("launcherLanguageHref", () => {
    it("maps supported locales to their landing routes and unsupported ones to null", () => {
        assert.deepEqual(LAUNCHER_LANGUAGES.map(launcherLanguageHref), [
            "/",
            "/en/",
            null,
            null,
            null,
            "/pt/",
            null,
            "/fr/",
        ]);
    });
});

describe("notificationKind", () => {
    it("matches notification types case-insensitively", () => {
        assert.equal(notificationKind("Info"), "info");
        assert.equal(notificationKind("INFO"), "info");
        assert.equal(notificationKind("info"), "info");
        assert.equal(notificationKind("Warning"), "warning");
        assert.equal(notificationKind("WARNING"), "warning");
        assert.equal(notificationKind("Exclamation"), "exclamation");
        assert.equal(notificationKind("EXCLAMATION"), "exclamation");
    });

    it("falls back to info when the type is missing or unknown", () => {
        assert.equal(notificationKind(null), "info");
        assert.equal(notificationKind(undefined), "info");
        assert.equal(notificationKind(""), "info");
        assert.equal(notificationKind("   "), "info");
        assert.equal(notificationKind("other"), "info");
    });
});

describe("formatPlaytime", () => {
    it("returns an empty string for non-positive or non-finite values", () => {
        assert.equal(formatPlaytime(0), "");
        assert.equal(formatPlaytime(-15), "");
        assert.equal(formatPlaytime(Number.NaN), "");
        assert.equal(formatPlaytime(Number.POSITIVE_INFINITY), "");
    });

    it("formats minutes under an hour, exact hours and mixed hours with minutes", () => {
        assert.equal(formatPlaytime(1), "1 min");
        assert.equal(formatPlaytime(59), "59 min");
        assert.equal(formatPlaytime(60), "1 h");
        assert.equal(formatPlaytime(120), "2 h");
        assert.equal(formatPlaytime(61), "1 h 1 min");
        assert.equal(formatPlaytime(200), "3 h 20 min");
        assert.equal(formatPlaytime(90.9), "1 h 30 min");
    });
});

describe("themeStyle", () => {
    it("uses platform-specific primaryFgHover for Cefireon and shared values for other themes", () => {
        const cefireon = LAUNCHER_THEMES.find(theme => theme.name === "Cefireon");
        const volcarona = LAUNCHER_THEMES.find(theme => theme.name === "Volcarona");
        assert.ok(cefireon);
        assert.ok(volcarona);

        const cefireonDesktop = themeStyle(cefireon, "Desktop");
        const cefireonAndroid = themeStyle(cefireon, "Android");
        assert.match(cefireonDesktop, /(?:^|;)--lt-primary-fg-hover:#33b0b0(?:;|$)/);
        assert.match(cefireonAndroid, /(?:^|;)--lt-primary-fg-hover:#343434(?:;|$)/);
        assert.equal(themeStyle(volcarona, "Desktop"), themeStyle(volcarona, "Android"));
    });

    it("includes the live indicator custom property for both platforms", () => {
        const theme = LAUNCHER_THEMES[0]!;
        assert.match(themeStyle(theme, "Desktop"), /(?:^|;)--lt-live-indicator:#eb0400(?:;|$)/);
        assert.match(themeStyle(theme, "Android"), /(?:^|;)--lt-live-indicator:#eb0400(?:;|$)/);
    });
});
