'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.DebugCameraController = function(_camEntity, _inputHandler)   {
    var protectedVars = {};
    var protectedFuns = {};
    SmartVizX.CameraController.call(this, _camEntity, protectedVars, protectedFuns);

    var inputHandler = _inputHandler;
    var lastFrameTime = 0.0;
    var speed = 40.0;
    var sensitivityX = 40.0;
    var sensitivityY = 40.0;

    var maxPitchAngle = 60.0;
    var dirtyAngles = false;
    var currYaw = 0.0;
    var currPitch = 0.0;

    var scope = this;

    (function() {
        inputHandler.addOnEvent('onMoveForward', onMoveForward, 'onMoveForward');
        inputHandler.addOnEvent('onMoveBackward', onMoveBackward, 'onMoveBackward');
        inputHandler.addOnEvent('onMoveLeft', onMoveLeft, 'onMoveLeft');
        inputHandler.addOnEvent('onMoveRight', onMoveRight, 'onMoveRight');
        inputHandler.addOnEvent('onLookUp', onLookUp, 'onLookUp');
        inputHandler.addOnEvent('onLookDown', onLookDown, 'onLookDown');
        inputHandler.addOnEvent('onLookLeft', onLookLeft, 'onLookLeft');
        inputHandler.addOnEvent('onLookRight', onLookRight, 'onLookRight');
        inputHandler.addOnEvent('onMoveUp', onMoveUp, 'onMoveUp');
        inputHandler.addOnEvent('onMoveDown', onMoveDown, 'onMoveDown');

        _inputHandler = undefined;
    })();

    scope.DebugCameraController_destroyInternal = function()  {

        inputHandler.removeOnEvent(onMoveForward);
        inputHandler.removeOnEvent(onMoveBackward);
        inputHandler.removeOnEvent(onMoveLeft);
        inputHandler.removeOnEvent(onMoveRight);
        inputHandler.removeOnEvent(onLookUp);
        inputHandler.removeOnEvent(onLookDown);
        inputHandler.removeOnEvent(onLookLeft);
        inputHandler.removeOnEvent(onLookRight);
        inputHandler.removeOnEvent(onMoveUp);
        inputHandler.removeOnEvent(onMoveDown);

        protectedVars = undefined;
        protectedFuns = undefined;
        inputHandler = undefined;
        scope = undefined;
    }

    function onMoveForward()    {
        if (scope.getEnabled()) {
            var direction = pc.Vec3.FORWARD.clone();
            direction = protectedVars.camera.getRotation().transformVector(direction);
            direction.scale(lastFrameTime * speed);
            var pos = protectedVars.camera.getPosition();
            pos.add(direction);
            protectedVars.camera.setPosition(pos);
        }
    }

    function onMoveBackward()   {
        if (scope.getEnabled()) {
            var direction = pc.Vec3.FORWARD.clone();
            direction.scale(-1.0);
            direction = protectedVars.camera.getRotation().transformVector(direction);
            direction.scale(lastFrameTime * speed);
            var pos = protectedVars.camera.getPosition();
            pos.add(direction);
            protectedVars.camera.setPosition(pos);
        }
    }

    function onMoveLeft()   {
        if (scope.getEnabled()) {
            var direction = pc.Vec3.RIGHT.clone();
            direction.scale(-1.0);
            direction = protectedVars.camera.getRotation().transformVector(direction);
            direction.scale(lastFrameTime * speed);
            var pos = protectedVars.camera.getPosition();
            pos.add(direction);
            protectedVars.camera.setPosition(pos);
        }
    }

    function onMoveRight()  {
        if (scope.getEnabled()) {
            var direction = pc.Vec3.RIGHT.clone();
            direction = protectedVars.camera.getRotation().transformVector(direction);
            direction.scale(lastFrameTime * speed);
            var pos = protectedVars.camera.getPosition();
            pos.add(direction);
            protectedVars.camera.setPosition(pos);
        }
    }

    function onLookUp() {
        if (scope.getEnabled()) {
            protectedFuns.addPitch(sensitivityX * lastFrameTime);
        }
    }

    function onLookDown()   {
        if (scope.getEnabled()) {
            protectedFuns.addPitch(-sensitivityX * lastFrameTime);
        }
    }

    function onLookLeft()   {
        if (scope.getEnabled()) {
            protectedFuns.addYaw(sensitivityY * lastFrameTime);
        }
    }

    function onLookRight()  {
        if (scope.getEnabled()) {
            protectedFuns.addYaw(-sensitivityY * lastFrameTime);
        }
    }

    function onMoveUp() {
        if (scope.getEnabled()) {
            var direction = pc.Vec3.UP.clone();
            direction = protectedVars.camera.getRotation().transformVector(direction);
            direction.scale(lastFrameTime * speed);
            var pos = protectedVars.camera.getPosition();
            pos.add(direction);
            protectedVars.camera.setPosition(pos);
        }
    }

    function onMoveDown()   {
        if (scope.getEnabled()) {
            var direction = pc.Vec3.UP.clone();
            direction.scale(-1.0);
            direction = protectedVars.camera.getRotation().transformVector(direction);
            direction.scale(lastFrameTime * speed);
            var pos = protectedVars.camera.getPosition();
            pos.add(direction);
            protectedVars.camera.setPosition(pos);
        }
    }

    scope.DebugCameraController_updateInternal = function(_delta_time)    {
        lastFrameTime = _delta_time;
        if (scope.getEnabled()) {
            updateRotation();
        }
    }

    scope.DebugCameraController_setEnabledInternal = function(_enabled) {
        /*var camEuler = new THREE.Euler();
        camEuler.setFromQuaternion(this.camera.quaternion, 'YXZ');

        if (enabled)    {
            currYaw = THREE.Math.radToDeg(camEuler.y);
            currPitch = THREE.Math.radToDeg(camEuler.x);
            UpdateRotation();
        }*/
    }

    //temp variables
    var yawRot = new pc.Quat();
    var pitchRot = new pc.Quat();
    function updateRotation()   {
        if (dirtyAngles)    {
            var translate = protectedVars['camera'].getPosition();

            yawRot.setFromAxisAngle(pc.Vec3.UP, currYaw);
            var right = yawRot.transformVector(pc.Vec3.RIGHT);

            pitchRot.setFromAxisAngle(right, currPitch);
            pitchRot.mul(yawRot);

            protectedVars['camera'].setRotation(pitchRot);
            protectedVars['camera'].setPosition(translate);

            dirtyAngles = false;
        }
    }

    protectedFuns.addYaw = function(_yaw)  {
        currYaw += _yaw;
        dirtyAngles = true;
    }

    protectedFuns.addPitch = function(_pitch)  {
        currPitch += _pitch;
        currPitch = pc.math.clamp(currPitch, -maxPitchAngle, maxPitchAngle);
        dirtyAngles = true;
    }
}

SmartVizX.DebugCameraController.prototype = Object.create( SmartVizX.CameraController.prototype );
SmartVizX.DebugCameraController.prototype.constructor = SmartVizX.DebugCameraController;

SmartVizX.DebugCameraController.prototype.destroy = function() {
    SmartVizX.CameraController.prototype.destroy.call(this);
    this.DebugCameraController_destroyInternal();
};

SmartVizX.DebugCameraController.prototype.update = function(_delta_time)  {
    SmartVizX.CameraController.prototype.update.call(this, _delta_time);
    this.DebugCameraController_updateInternal(_delta_time);
}

SmartVizX.DebugCameraController.prototype.setEnabled = function(_enabled) {
    SmartVizX.EventHandler.prototype.setEnabled.call(this, _enabled);
    this.DebugCameraController_setEnabledInternal(_enabled);
}
