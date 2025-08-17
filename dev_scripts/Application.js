'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.Application = function(_container)   {
    var container = _container;
    var canvas;

    var playCanvasApp;
    var initialized = false;
    var inputHandler = undefined;
    var pcCameraEntity = undefined;
    var project = undefined;
    var assetLoader;
    var meshManager;
    var materialManager;
    var textureManager;

    var camControllers;
    var currCameraController = -1;

    var stateMachineStarted = false;

    var lastFullScreen = false;

    var charControllerEnt;
    var charController;

    var vivizUI;

    var scope = this;

    (function() {
        canvas = document.createElement('canvas');

        var width = container.clientWidth;
        var height = container.clientHeight;

        canvas.id = 'ViVizPlayCanvas';
        canvas.width = width;
        canvas.height = height;
        canvas.style.width = 100 + '%';
        canvas.style.height = 100 + '%';

        container.appendChild(canvas);

        _container = undefined;
        stateMachineStarted = false;
    })();

    scope.Application_destroyInternal = function()  {
        if (project)    {
            project.destroy();
            project = undefined;
        }
        inputHandler.destroy();
        playCanvasApp.destroy();

        if (assetLoader)    {
            assetLoader.destroy();
            assetLoader = undefined;
        }
        if (meshManager)    {
            meshManager.destroy();
            meshManager = undefined;
        }
        if (materialManager)    {
            materialManager.destroy();
            materialManager = undefined;
        }

        if (textureManager) {
            textureManager.destroy();
            textureManager = undefined;
        }

        if (vivizUI)    {
            vivizUI.destroy();
            vivizUI = undefined;
        }

        if (canvas) {
            container.removeChild(canvas);
        }
        inputHandler = undefined;
        playCanvasApp = undefined;
        container = undefined;
        canvas = undefined;
        scope = undefined;
    }

    scope.Application_initInternal = function() {
        if (initialized)    {
            return;
        }

        playCanvasApp = new pc.Application(canvas, {vr: false, graphicsDeviceOptions: { antialias: true, stencil: false }});
        playCanvasApp.graphicsDevice.maxPixelRatio = window.devicePixelRatio;
        playCanvasApp.start();
        playCanvasApp.setCanvasFillMode(pc.FILLMODE_NONE);
        playCanvasApp.setCanvasResolution(pc.RESOLUTION_AUTO);
        playCanvasApp.resizeCanvas(container.clientWidth, container.clientHeight);

        SmartVizX.Settings.initSettingsItems(playCanvasApp);
        if (SmartVizX.DebugMeshPool)    {
            SmartVizX.Settings.debugMeshPool = new SmartVizX.DebugMeshPool(playCanvasApp.root);
        }

        // hook up window resize events
        window.addEventListener("resize", onResize);
        window.addEventListener('orientationchange', onOrientationChange, false);

        // Create camera entity
        pcCameraEntity = new pc.Entity();
        pcCameraEntity.addComponent("camera", {clearColor: new pc.Color(0.2, 0.2, 0.2), nearClip: 0.1, farClip: 10000, fov: 50 });
        pcCameraEntity.setPosition(0, 0, -10);
        pcCameraEntity.lookAt(pc.Vec3.ZERO, pcCameraEntity.up);
        playCanvasApp.root.addChild(pcCameraEntity);

        // Add a pc.LightComponent to an entity
        var lightEntity1 = new pc.Entity();
        lightEntity1.addComponent('light', {
            type: "directional",
            color: new pc.Color(0.7, 0.7, 0.7),
            range: 10000
        });

        lightEntity1.setPosition(-10, 10, 10);
        lightEntity1.lookAt(pc.Vec3.ZERO, lightEntity1.up);

        playCanvasApp.root.addChild(lightEntity1);

        // Add a pc.LightComponent to an entity
        var lightEntity2 = new pc.Entity();
        lightEntity2.addComponent('light', {
            type: "directional",
            color: new pc.Color(0.7, 0.7, 0.7),
            range: 10000
        });

        lightEntity2.setPosition(-20, -10, 10);
        lightEntity2.lookAt(pc.Vec3.ZERO, lightEntity2.up);

        playCanvasApp.root.addChild(lightEntity2);

        playCanvasApp.scene.ambientLight.set(0.2, 0.2, 0.2);

        vivizUI = new SmartVizX.ViViZUI(container);
        vivizUI.setLoadingVisible(true);

        inputHandler = new SmartVizX.ViVizInputHandler(canvas);//vivizUI.getContainer()
        camControllers = [new SmartVizX.ViViZCameraController(pcCameraEntity, playCanvasApp, inputHandler),  new SmartVizX.DebugCameraController(pcCameraEntity, inputHandler)];
        swapCameraControllers();

        inputHandler.setEnabled(true);
        inputHandler.addOnEvent('onKeyUp', onKeyUp);

        initScriptComponents();

        SmartVizX.Settings.DefaultMaterial = new pc.StandardMaterial();
        SmartVizX.Settings.DefaultMaterial.ambient.set(0.25, 0.25, 0.25);

        textureManager = new SmartVizX.TextureManager(playCanvasApp);
        assetLoader = new SmartVizX.AssetLoader();
        meshManager = new SmartVizX.MeshManager(playCanvasApp, assetLoader);
        materialManager = new SmartVizX.MaterialManager(playCanvasApp, assetLoader, textureManager);

        project = new SmartVizX.Project(playCanvasApp, assetLoader, meshManager, materialManager, onSceneLoaded);

        playCanvasApp.on("update", function (_deltaTime) {
            if (initialized)    {
                updateInternal(_deltaTime);
            }
        });

        charControllerEnt = new pc.Entity();
        var charControllerScript = charControllerEnt.addComponent("script");
        var height = 1.5;
        var radius = 0.25;

        var collision = charControllerEnt.addComponent('collision', {type: "capsule", radius: radius, height: height, axis: 1,  offset: pc.Vec3.ZERO.clone()});
        // "mass", "linearDamping", "angularDamping", "linearFactor", "angularFactor", "friction", "restitution", "type", "group", "mask"
        var rigidBody = charControllerEnt.addComponent("rigidbody", {type: "dynamic", mass: 1.0, linearDamping: 0.99, angularDamping: 0.0, friction: 0.75, restitution: 0.5});
        rigidBody.angularFactor = new pc.Vec3(0.0, 0.0, 0.0);
        charController = charControllerScript.create('SmartVizX.CharacterController', {attributes:{inputHandler:inputHandler, lookSensitivity: 0.5, height: height, radius: radius}});
        playCanvasApp.root.addChild(charControllerEnt);

        charControllerEnt.enabled = false;

        vivizUI.addOnEvent('toggleFullScreen', toggleFullScreen);

        initializeStates();
        initialized = true;
    }

    scope.getProject = function()   {
        return project;
    }

    scope.getViViZCameraController = function()   {
        return camControllers[0];
    }

    scope.getViVizUI = function()   {
        return vivizUI;
    }

    scope.getCurrentCameraController = function()   {
        return camControllers[currCameraController];
    }

    scope.getPCApp = function() {
        return playCanvasApp;
    }

    scope.getCharacterController = function()   {
        return charController;
    }

    scope.getTextureManager = function()    {
        return textureManager;
    }

    function updateInternal(_deltaTime) {
        var needResize = false;
        if (lastFullScreen != playCanvasApp.isFullscreen()) {
            if (playCanvasApp.isFullscreen())   {
                playCanvasApp.setCanvasFillMode(pc.FILLMODE_NONE, screen.width, screen.height);
                vivizUI.onWindowResize({width: screen.width, height: screen.height});
            }
            else {
                needResize = true;
            }
        }

        if (needResize) {
            onResize();
        }

        lastFullScreen = playCanvasApp.isFullscreen();

        inputHandler.update(_deltaTime);
        SmartVizX.ApplicationStateMachine.update(_deltaTime);
        if (camControllers[currCameraController])   {
            camControllers[currCameraController].update(_deltaTime);
        }

        if (vivizUI)    {
            vivizUI.update(_deltaTime);
        }

        if (SmartVizX.Settings.drawStoredDebugLine) {
            SmartVizX.Settings.drawStoredDebugLine();
        }

        assetLoader.update(_deltaTime);
    }

    function initScriptComponents() {
        if (SmartVizX.RegisterScript)   {
            var count = SmartVizX.RegisterScript.length;
            for (var i = 0; i < count; i++) {
                if (SmartVizX.RegisterScript[i])    {
                    SmartVizX.RegisterScript[i]();
                }
            }
        }
    }

    function initializeStates() {
        new SmartVizX.MainViewState(scope, inputHandler);
        new SmartVizX.AerialViewState(scope, inputHandler);
        new SmartVizX.BuildingViewState(scope, inputHandler);
        new SmartVizX.FloorViewState(scope, inputHandler);
        new SmartVizX.ApartmentViewState(scope, inputHandler);
        new SmartVizX.WalkthroughState(scope, inputHandler);
        new SmartVizX.FreeApartmentWalkState(scope, inputHandler);
        new SmartVizX.PannoTourSelectionState(scope, inputHandler);
        new SmartVizX.PannoTourState(scope, inputHandler);
    }

    function onSceneLoaded(_scene, _isMain)    {
        if (!_isMain)    {
            /*if (!stateMachineStarted)   {
                if (SmartVizX.Utils.isAllSceneTypesLoaded(project, SmartVizX.ApplicationSceneData.SceneTypes.ST_Building))  {
                    //SmartVizX.ApplicationStateMachine.pushState('MainViewState');
                    stateMachineStarted = true;

                }
            }*/
        }
        else {
            SmartVizX.ApplicationStateMachine.pushState('MainViewState');
            scope.getViVizUI().fadeToTransparent();
        }
    }

    function swapCameraControllers()    {
        if (currCameraController == -1) {
            camControllers[1].setEnabled(false);
            camControllers[0].setEnabled(true);
            currCameraController = 0;
        }
        else {
            currCameraController = 1 - currCameraController;
            camControllers[1- currCameraController].setEnabled(false);
            camControllers[currCameraController].setEnabled(true);
        }
    }

    function onKeyUp(keyData) {
        if (keyData.keyCode == 27)  {//escKey
            swapCameraControllers();
        }
        if (keyData.keyCode == 80)  {//escKey
            /*var allLoadingFiles = assetLoader.getCurrentlyLoadingFiles();
            var count = allLoadingFiles.length;
            for (var i = 0; i < count; i++) {
                console.log(allLoadingFiles[i]);
            }*/
        }
        /*if (keyData.keyCode == 109) { //-
            vivizUI.setLoadingVisible(true);
        }*/
    }

    function toggleFullScreen() {
        if (playCanvasApp)  {
            if (!playCanvasApp.isFullscreen())   {
                playCanvasApp.enableFullscreen(canvas, function() {

                }, function()   {
                });
            }
            else {
                playCanvasApp.disableFullscreen(function()  {

                });
            }
        }
    }

    function onResize() {
        if (playCanvasApp)  {
            if (!playCanvasApp.isFullscreen())   {
                //debugContainer.innerHTML = 'Resize called';
                //playCanvasApp.graphicsDevice.maxPixelRatio = defaultPixelRatio;
                canvas.width = container.clientWidth;
                canvas.height = container.clientHeight;
                canvas.style.width = 100 + '%';
                canvas.style.height = 100 + '%';
                playCanvasApp.setCanvasFillMode(pc.FILLMODE_NONE);

                if (playCanvasApp.isFullscreen())   {
                    vivizUI.onWindowResize({width: screen.width, height: screen.height});
                }
                else {
                    vivizUI.onWindowResize();
                }
            }
        }
    }

    function onOrientationChange(){
        if (playCanvasApp)   {
            if (playCanvasApp.isFullscreen())   {
                //playCanvasApp.graphicsDevice.maxPixelRatio = window.devicePixelRatio;
                playCanvasApp.setCanvasFillMode(pc.FILLMODE_NONE, screen.width, screen.height);
            }
            else {
                onResize();
            }

            if (playCanvasApp.isFullscreen())   {
                vivizUI.onWindowResize({width: screen.width, height: screen.height});
            }
            else {
                vivizUI.onWindowResize();
            }
        }

        document.body.style.zoom = 1.0;
    }
}

SmartVizX.Application.prototype.destroy = function() {
    this.Application_destroyInternal();
}

SmartVizX.Application.prototype.init = function() {
    this.Application_initInternal();
}

var ViViZMain = function(_container, _fullScreenButton)    {
    if (!SmartVizX.Utils.isIOSDevice())   {
        if (_fullScreenButton)  {
            _fullScreenButton.hidden = false;
        }
    }

    if (_fullScreenButton)  {
        _fullScreenButton.onclick = toggleFullScreen;
    }

    var app = new SmartVizX.Application(_container);
    app.init();

    function toggleFullScreen()	{
        if (app && created)	{
            app.toggleFullScreen();
        }
    }
}
