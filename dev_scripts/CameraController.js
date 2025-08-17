'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.CameraController = function(_camEntity, _protectedVars, _protectedFuns)   {
    var protectedVars = _protectedVars || {};
    var protectedFuns = _protectedFuns || {};
    SmartVizX.EventHandler.call(this, protectedVars, protectedFuns);

    protectedVars['camera'] = _camEntity;

    var scope = this;

    (function() {
        _camEntity = undefined;
        _protectedVars = undefined;
        _protectedFuns = undefined;
    })();

    scope.CameraController_destroyInternal = function() {
        protectedVars = undefined;
        protectedFuns = undefined;
        scope = undefined;
    }

    scope.CameraController_getCameraInternal = function()   {
        return protectedVars['camera'];
    }

    scope.CameraController_updateInternal = function(_delta_time)   {

    }
}

SmartVizX.CameraController.prototype = Object.create( SmartVizX.EventHandler.prototype );
SmartVizX.CameraController.prototype.constructor = SmartVizX.CameraController;

SmartVizX.CameraController.prototype.update = function(_delta_time)  {
    SmartVizX.EventHandler.prototype.update.call(this, _delta_time);
    this.CameraController_updateInternal(_delta_time);
}

SmartVizX.CameraController.prototype.destroy = function() {
    SmartVizX.EventHandler.prototype.destroy.call(this);
    this.CameraController_destroyInternal();
};

SmartVizX.CameraController.prototype.getCamera = function() {
    return this.CameraController_getCameraInternal();
};
