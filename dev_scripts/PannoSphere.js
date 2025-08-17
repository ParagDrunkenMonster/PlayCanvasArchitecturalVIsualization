'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

SmartVizX.PanoSphere = function(_pcApp, _onLoaded, _onLoadFailed)   {
    var playCanvasApp = _pcApp;
    var onLoaded = _onLoaded;
    var onLoadFailed = _onLoadFailed;

    var sphereEntity;
    var sphereComponent;
    var sphereMeshInst;

    var originalMaterial;

    var scope = this;

    (function() {
        loadPhotoSphere(function(_model)  {
            sphereEntity = new pc.Entity();
            sphereComponent = sphereEntity.addComponent("model");
            sphereEntity.model.model = _model;
            sphereEntity.setLocalScale(new pc.Vec3(1000, 1000, 1000));

            playCanvasApp.root.addChild(sphereEntity);

            sphereEntity.enabled = false;

            sphereMeshInst = sphereEntity.model.model.meshInstances[0];

            originalMaterial = sphereMeshInst.material;

            if (onLoaded)   {
                onLoaded(sphereMeshInst);
            }

        }, function(_err) {
            if (onLoadFailed)   {
                onLoadFailed(_err);
            }
        });

        _pcApp = undefined;
    })();

    scope.PanoSphere_destroyInternal = function()   {
        if (sphereEntity)    {
            sphereEntity.destroy();
            playCanvasApp.root.removeChild(sphereEntity);
        }

        if (originalMaterial)   {
            originalMaterial.destroy();
            originalMaterial = undefined;
        }

        sphereEntity = undefined;
        sphereComponent = undefined;

        onLoaded = undefined;
        onLoadFailed = undefined;
        scope = undefined;
    }

    scope.PanoSphere_updateInternal = function(_dt)    {

    }

    function loadPhotoSphere(_onLoad, _onLoadError) {
        var model = SmartVizX.Utils.createSphereMesh(playCanvasApp, 1.0, 128, 256, false);
        if (model)  {
            if (_onLoad)    {
                _onLoad(model);
            }
        }
        else {
            if (_onLoadError)   {
                _onLoadError("Unable to create sphere");
            }
        }
    }

    scope.PanoSphere_getPanoSphereMeshInstInternal = function() {
        return sphereMeshInst;
    }

    scope.PanoSphere_setRotationInternal = function(_rot)   {
        sphereEntity.setRotation(_rot);
    }

    scope.PanoSphere_setEnabledInternal = function(_enabled)    {
        sphereEntity.enabled = _enabled;
    }
}

SmartVizX.PanoSphere.prototype.destroy = function()  {
    return this.PanoSphere_destroyInternal();
}

SmartVizX.PanoSphere.prototype.update = function(_dt)  {
    return this.PanoSphere_updateInternal(_dt);
}

SmartVizX.PanoSphere.prototype.getPanoSphereMeshInst = function()   {
    return this.PanoSphere_getPanoSphereMeshInstInternal();
}

SmartVizX.PanoSphere.prototype.setRotation = function(_rot)   {
    return this.PanoSphere_setRotationInternal(_rot);
}

SmartVizX.PanoSphere.prototype.setEnabled = function(_enabled)   {
    return this.PanoSphere_setEnabledInternal(_enabled);
}
