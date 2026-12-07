const ElfProgress = (() => {
    const STORAGE_KEY = "elfMagicProgress";

    // Map each gameId to its matching trophy token
    const GAME_TOKENS = {
        "snowball-fight": "snowflake",
        "catch-presents": "present",
        "reindeer-dash": "reindeer",
        "toy-factory": "toy",
        "chimney-drop": "chimney",
        "build-snowman": "snowman",
        "target-toss": "ornament",
        "light-untangle": "bulb",
        "sleigh-delivery": "sleigh",
        "north-pole-challenge": "star",
        // Reserved for expansion (#11+)
        "gingerbread-smash": "gingerbread"
    };

    function get() {
        const defaultData = { unlockedTokens: [], stars: {} };
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return saved ? { ...defaultData, ...saved } : defaultData;
        } catch (e) {
            return defaultData;
        }
    }

    function save(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    // Automatically runs when a game opens via an NFC tag (?token=toy)
    function init(gameId, expectedToken) {
        const params = new URLSearchParams(window.location.search);
        const scannedToken = (params.get("token") || "").toLowerCase().trim();

        if (scannedToken && scannedToken === expectedToken.toLowerCase()) {
            const data = get();
            if (!data.unlockedTokens.includes(scannedToken)) {
                data.unlockedTokens.push(scannedToken);
            }
            // Award at least 1 star for scanning the NFC trophy
            data.stars[gameId] = Math.max(data.stars[gameId] || 0, 1);
            save(data);

            // Clean URL so refreshing doesn't re-trigger
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }

    // Call at Game Over to award 1 to 3 stars based on score
    function awardStars(gameId, score, thresholds = [100, 250, 450]) {
        let earned = 1;
        if (score >= thresholds[2]) earned = 3;
        else if (score >= thresholds[1]) earned = 2;
        else if (score >= thresholds[0]) earned = 1;

        const data = get();
        const previousBest = data.stars[gameId] || 0;
        if (earned > previousBest) {
            data.stars[gameId] = earned;
        }

        // Guarantee the trophy token is marked unlocked if stars were earned
        const token = GAME_TOKENS[gameId];
        if (token && !data.unlockedTokens.includes(token)) {
            data.unlockedTokens.push(token);
        }

        save(data);
        return earned;
    }

    return { init, awardStars, get, GAME_TOKENS };
})();
window.ElfProgress = ElfProgress;
