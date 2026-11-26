// Scene template for After Effects (ExtendScript / ES3).
// Copy to PROJECT/scripts/sceneNN.jsx, fill CONFIG and the BUILD section.
// Safe to re-run: comps with the same names are removed and rebuilt.

(function () {
    // ===================== CONFIG =====================
    var CONFIG = {
        projectDir: "/Users/USER/Desktop/PROJECT",   // absolute path, forward slashes
        width: 1080,
        height: 1920,
        fps: 30,
        pixelAspect: 1,
        scenes: [
            // ALL scenes of the video in order (used to assemble MAIN), name + duration in seconds.
            // In RUN below call only the scenes of the current batch.
            { name: "Scene_01", duration: 4.0 },
            { name: "Scene_02", duration: 5.0 }
        ],
        colors: {
            bg: "#0E0E10",
            primary: "#F2F2F2",
            accent: "#FF4D2E"
        },
        fonts: {
            title: "Montserrat-Bold",       // exact PostScript names
            body: "Montserrat-Regular"
        },
        ease: 80,          // keyframe influence in %
        motionBlur: true,
        saveProject: true,
        showAlerts: false  // keep false when Claude runs the script (alerts block automation)
    };

    var LOG_LINES = [];
    function log(msg) {
        LOG_LINES.push(msg);
        $.writeln(msg);
    }
    function writeLog() {
        var f = new File(CONFIG.projectDir + "/scripts/last_run.log");
        f.encoding = "UTF-8";
        if (f.open("w")) {
            f.write(LOG_LINES.join("\n"));
            f.close();
        }
    }

    // ===================== HELPERS =====================
    function hex(h) {
        h = h.replace("#", "");
        return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255];
    }

    function frames(f) { return f / CONFIG.fps; }

    function findItem(name, type) {
        for (var i = 1; i <= app.project.numItems; i++) {
            var it = app.project.item(i);
            if (it.name === name && (!type || it instanceof type)) { return it; }
        }
        return null;
    }

    function getFolder(name) {
        var f = findItem(name, FolderItem);
        return f ? f : app.project.items.addFolder(name);
    }

    function freshComp(name, duration) {
        var old = findItem(name, CompItem);
        if (old) { old.remove(); }
        var c = app.project.items.addComp(name, CONFIG.width, CONFIG.height, CONFIG.pixelAspect, duration, CONFIG.fps);
        c.parentFolder = getFolder("scenes");
        c.motionBlur = CONFIG.motionBlur;
        return c;
    }

    function tr(layer, matchName) {
        return layer.property("ADBE Transform Group").property(matchName);
    }

    // Set keyframes [[timeSec, value], ...] with numeric ease on every key.
    function animate(prop, keys, influence) {
        var inf = influence || CONFIG.ease;
        for (var i = 0; i < keys.length; i++) {
            prop.setValueAtTime(keys[i][0], keys[i][1]);
        }
        var dims = 1;
        var v = prop.value;
        if (v instanceof Array && prop.propertyValueType !== PropertyValueType.TwoD_SPATIAL && prop.propertyValueType !== PropertyValueType.ThreeD_SPATIAL) {
            dims = v.length;
        }
        var easeArr = [];
        for (var d = 0; d < dims; d++) { easeArr.push(new KeyframeEase(0, inf)); }
        for (var k = 1; k <= prop.numKeys; k++) {
            prop.setTemporalEaseAtKey(k, easeArr, easeArr);
        }
    }

    function addSolid(comp, name, color) {
        var s = comp.layers.addSolid(hex(color), name, comp.width, comp.height, 1, comp.duration);
        return s;
    }

    function addText(comp, name, text, font, size, color, pos) {
        var l = comp.layers.addText(text);
        l.name = name;
        var p = l.property("ADBE Text Properties").property("ADBE Text Document");
        var td = p.value;
        td.resetCharStyle();
        td.text = text;
        td.font = font;
        td.fontSize = size;
        td.applyFill = true;
        td.fillColor = hex(color);
        td.applyStroke = false;
        td.justification = ParagraphJustification.CENTER_JUSTIFY;
        p.setValue(td);
        // center anchor on the text box
        var r = l.sourceRectAtTime(0, false);
        tr(l, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
        tr(l, "ADBE Position").setValue(pos);
        if (app.fonts && app.fonts.getFontsByPostScriptName) {
            if (app.fonts.getFontsByPostScriptName(font).length === 0) { log("WARNING: font not installed: " + font); }
        }
        l.motionBlur = CONFIG.motionBlur;
        return l;
    }

    function importAsset(fileName) {
        var path = CONFIG.projectDir + "/assets/" + fileName;
        var existing = findItem(fileName, FootageItem);
        if (existing) { return existing; }
        var f = new File(path);
        if (!f.exists) { throw new Error("Asset not found: " + path); }
        var item = app.project.importFile(new ImportOptions(f));
        item.parentFolder = getFolder("assets");
        return item;
    }

    // Place an asset scaled to a target width in px.
    function addAsset(comp, fileName, name, targetWidth, pos) {
        var item = importAsset(fileName);
        var l = comp.layers.add(item);
        l.name = name;
        var s = targetWidth / item.width * 100;
        tr(l, "ADBE Scale").setValue([s, s]);
        tr(l, "ADBE Position").setValue(pos);
        l.motionBlur = CONFIG.motionBlur;
        return l;
    }

    // 2D camera rig: a null that every other layer gets parented to.
    function addCameraNull(comp) {
        var n = comp.layers.addNull(comp.duration);
        n.name = "CAMERA_CTRL";
        tr(n, "ADBE Anchor Point").setValue([50, 50]);
        tr(n, "ADBE Position").setValue([comp.width / 2, comp.height / 2]);
        return n;
    }

    function parentAllTo(comp, ctrl) {
        for (var i = 1; i <= comp.numLayers; i++) {
            var l = comp.layer(i);
            if (l !== ctrl && l.parent === null) { l.parent = ctrl; }
        }
    }

    // 3D one-node camera parented to a 3D null. lensMm on 36 mm film width.
    function addCamera(comp, lensMm) {
        var ctrl = comp.layers.addNull(comp.duration);
        ctrl.name = "CAMERA_CTRL";
        ctrl.threeDLayer = true;
        var cam = comp.layers.addCamera("CAMERA", [comp.width / 2, comp.height / 2]);
        cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
        var zoom = comp.width * lensMm / 36;
        cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(zoom);
        tr(cam, "ADBE Position").setValue([comp.width / 2, comp.height / 2, -zoom]);
        tr(ctrl, "ADBE Position").setValue([comp.width / 2, comp.height / 2, -zoom]);
        cam.parent = ctrl;
        return { ctrl: ctrl, cam: cam, zoom: zoom };
    }

    function buildMain() {
        var total = 0;
        var i;
        for (i = 0; i < CONFIG.scenes.length; i++) { total += CONFIG.scenes[i].duration; }
        var main = findItem("MAIN", CompItem);
        if (main) {
            while (main.numLayers > 0) { main.layer(1).remove(); }
            if (main.duration < total) { main.duration = total; }
        } else {
            main = app.project.items.addComp("MAIN", CONFIG.width, CONFIG.height, CONFIG.pixelAspect, total, CONFIG.fps);
        }
        var t = 0;
        for (i = 0; i < CONFIG.scenes.length; i++) {
            var sc = findItem(CONFIG.scenes[i].name, CompItem);
            if (sc) {
                var l = main.layers.add(sc);
                l.startTime = t;
                l.moveToEnd();
            }
            t += CONFIG.scenes[i].duration;
        }
        return main;
    }

    // ===================== BUILD =====================
    // One function per scene. Use only moves and transitions from style_guide.md.

    function scene01() {
        var comp = freshComp("Scene_01", CONFIG.scenes[0].duration);
        addSolid(comp, "S01_bg", CONFIG.colors.bg);
        var title = addText(comp, "S01_title", "TITLE", CONFIG.fonts.title, 120, CONFIG.colors.primary, [comp.width / 2, comp.height / 2]);

        // Example move: slide up + fade in over 12 frames.
        animate(tr(title, "ADBE Position"), [
            [0, [comp.width / 2, comp.height / 2 + 80]],
            [frames(12), [comp.width / 2, comp.height / 2]]
        ]);
        animate(tr(title, "ADBE Opacity"), [[0, 0], [frames(12), 100]]);

        var camCtrl = addCameraNull(comp);
        parentAllTo(comp, camCtrl);
        // Example camera push-in over the whole scene.
        animate(tr(camCtrl, "ADBE Scale"), [[0, [100, 100]], [comp.duration, [108, 108]]], 33);
        return comp;
    }

    function scene02() {
        var comp = freshComp("Scene_02", CONFIG.scenes[1].duration);
        addSolid(comp, "S02_bg", CONFIG.colors.bg);
        // ...
        return comp;
    }

    // ===================== RUN =====================
    app.beginUndoGroup("Build scenes");
    try {
        scene01();
        scene02();
        buildMain();
        if (CONFIG.saveProject) {
            app.project.save(new File(CONFIG.projectDir + "/project.aep"));
        }
        log("OK: scenes built");
    } catch (e) {
        var msg = "ERROR: " + e.toString() + (e.line ? " (line " + e.line + ")" : "");
        log(msg);
        if (CONFIG.showAlerts) { alert(msg); }
    }
    app.endUndoGroup();
    writeLog();
})();
