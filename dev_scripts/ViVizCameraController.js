'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

SmartVizX.ViViZCameraController = function(_camEntity, _pcApp, _inputHandler) {
    var protectedVars = {};
    var protectedFuns = {};
    SmartVizX.CameraController.call(this, _camEntity, protectedVars, protectedFuns);

    var pcApp = _pcApp;
    var inputHandler = _inputHandler;
    var stateMachine;
    var currentPosition = new pc.Vec3();
    var currentOrientation = new pc.Quat();
    var pathFollower;
    var followerNode;
    var transitionToIdle = false;
    var pannoTourStatePaused;
    var pannoTourCameraEulerAngles = new pc.Vec3();
    var pannoTourSensitivity = 0.25;
    var scope = this;

    (function() {
        InitializeLocal();
    })();

    function InitializeLocal() {
        if (stateMachine == undefined || stateMachine == null) {
            stateMachine = new SmartVizX.SimpleStateMachine();
            stateMachine.addNewState('Idle', idleBegin, idleUpdate, idleEnd);
            stateMachine.addNewState('FollowPath', followPathBegin, followPathUpdate, followPathEnd);
            stateMachine.addNewState('MoveToPosOrt', moveToPositionBegin, moveToPositionUpdate, moveToPositionEnd);
            stateMachine.addNewState('AttachToNode', attachToNodeBegin, attachToNodeUpdate, attachToNodeEnd);
            stateMachine.addNewState('PannoTourCamera', pannoTourCameraBegin, pannoTourCameraUpdate, pannoTourCameraEnd);
        }

        currentPosition.copy(protectedVars.camera.getPosition());
        currentOrientation.copy(protectedVars.camera.getRotation());
    }

    scope.ViViZCameraController_destroyInternal = function() {
        protectedVars = undefined;
        protectedFuns = undefined;
        scope = undefined;
    }

    scope.ViViZCameraController_setEnabledInternal = function(_enabled) {
        if (_enabled) {
            protectedVars.camera.setPosition(currentPosition);
            protectedVars.camera.setRotation(currentOrientation);
        } else {
            currentPosition.copy(protectedVars.camera.getPosition());
            currentOrientation.copy(protectedVars.camera.getRotation());
        }
    }

    scope.ViViZCameraController_updateInternal = function(_dt) {
        stateMachine.update(_dt);
    }

    scope.ViViZCameraController_moveToPositionOrientationInternal = function(_position, _orientation) {
        stateMachine.setState('MoveToPosOrt', {position: _position, orientation: _orientation});
    }

    scope.ViViZCameraController_followPathInternal = function(_path, _options)  {
        stateMachine.setState('FollowPath', {path: _path, options: _options});
    }

    scope.ViViZCameraController_setPositionOrientationInternal = function(_position, _orientation) {
        protectedVars.camera.setPosition(_position);
        protectedVars.camera.setRotation(_orientation);
        currentPosition.copy(_position);
        currentOrientation.copy(_orientation);
        stateMachine.setState('Idle', {});
    }

    scope.ViViZCameraController_getPathFollowerDataInternal = function() {
        return pathFollowState.getPathFollowerData();
    }

    scope.ViViZCameraController_getPositionInternal = function()  {
        return protectedVars.camera.getPosition();
    }

    scope.ViViZCameraController_getEulerAnglesInternal = function()    {
        return protectedVars.camera.getEulerAngles();
    }

    scope.ViViZCameraController_getRotationInternal = function()    {
        return protectedVars.camera.getRotation();
    }

    scope.ViViZCameraController_attachToEntityInternal = function(_attachEntity)    {
        stateMachine.setState('AttachToNode', {entity: _attachEntity});
    }

    scope.ViViZCameraController_getFollowPathSnapshotInternal = function()  {
        return pathFollower.getSnapshot();
    }

    scope.ViViZCameraController_getCameraEntityInternal = function()    {
        return protectedVars.camera;
    }

    scope.ViViZCameraController_setPannoCameraInternal = function() {
        stateMachine.setState('PannoTourCamera');
    }

    function transition(_currState)   {
        if (transitionToIdle)   {
            return 'Idle';
        }
        return undefined;
    }

    function idleBegin(_endedStateData, _startingStateData, _startData)    {

    }

    function idleUpdate(_currStateData, _dt)   {

    }

    function idleEnd(_endingStateData, _nextState)  {

    }

    function followPathBegin(_endedStateData, _startingStateData, _startData)  {
        if (followerNode == undefined || followerNode == null)  {
            followerNode = new pc.Entity();
            followerNode.name = 'ViVizCameraPathFollower';
            pcApp.root.addChild(followerNode);
        }

        if (pathFollower == undefined || pathFollower == null)  {
            pathFollower = new SmartVizX.PathFollower();
            pathFollower.addOnEvent('onPathEnd', onPathEnd);
        }

        if (_startData.options.snapshot)    {
            _startingStateData.data.transformPath = _startData.options.snapshot.transformPath;
        }
        else {
            _startingStateData.data.transformPath = _startData.path;
        }

        var ort = SmartVizX.Utils.getCameraRotationFromEntity(protectedVars.camera);
        followerNode.setPosition(protectedVars.camera.getPosition());
        followerNode.setRotation(ort);

        _startData.options['followNode'] = followerNode;

        pathFollower.setEnabled(true);
        if (_startData.options.snapshot)   {
            pathFollower.setSnapshot(_startData.options.snapshot);
        }
        else {
            pathFollower.startFollowing(_startData.path, _startData.options);
        }

        var ort = SmartVizX.Utils.getCameraRotationFromEntity(followerNode);
        protectedVars.camera.setPosition(followerNode.getPosition());
        protectedVars.camera.setRotation(ort);

        stateMachine.setCanChangeState(false);
        transitionToIdle = false;
    }

    function followPathUpdate(_currStateData, _dt) {
        pathFollower.update(_dt);

        var ort = SmartVizX.Utils.getCameraRotationFromEntity(followerNode);
        protectedVars.camera.setPosition(followerNode.getPosition());
        protectedVars.camera.setRotation(ort);
    }

    function followPathEnd(_endingStateData, _nextState)    {

    }

    function onPathEnd()    {
        protectedFuns.executeEventCallbacks('onTargetReached', null);
        stateMachine.setCanChangeState(true);
        transitionToIdle = true;
    }

    function moveToPositionBegin(_endedStateData, _startingStateData, _startData)  {
        _startingStateData.data.position = _startData.position;
        _startingStateData.data.orientation = _startData.orientation;

        _startingStateData.data.currPosition = protectedVars.camera.getPosition();
        _startingStateData.data.currOrientation = protectedVars.camera.getRotation();
        _startingStateData.data.currLerpT = 0.0;

        _startingStateData.data.currDirection = _startingStateData.data.currOrientation.transformVector(pc.Vec3.FORWARD);
        _startingStateData.data.targetDirection = _startingStateData.data.orientation.transformVector(pc.Vec3.FORWARD);

        stateMachine.setCanChangeState(false);
        transitionToIdle = false;
    }

    function moveToPositionUpdate(_currStateData, _dt)  {
        _currStateData.data.currPosition.lerp(_currStateData.data.currPosition, _currStateData.data.position, _currStateData.data.currLerpT);
        _currStateData.data.currOrientation.slerp(_currStateData.data.currOrientation, _currStateData.data.orientation, _currStateData.data.currLerpT);

        _currStateData.data.currDirection = _currStateData.data.currOrientation.transformVector(pc.Vec3.FORWARD);

        var DIST_EPSILON = 0.01;
        var ANGLE_EPSILON = (1.0/100.0) * 0.0174533; // 0.01 degree

        if (checkDistAngle(_currStateData.data.currPosition,  _currStateData.data.position, _currStateData.data.currDirection, _currStateData.data.targetDirection, DIST_EPSILON, ANGLE_EPSILON))    {
            _currStateData.data.currPosition.copy(_currStateData.data.position);
            _currStateData.data.currOrientation.copy(_currStateData.data.orientation);
            protectedFuns.executeEventCallbacks('onTargetReached', null);
            transitionToIdle = true;
        }

        var DIST_ALMOST_EPSILON = 5;
        var ANGLE_ALMOST_EPSILON = 5 * 0.0174533; // 5 degree

        if (checkDistAngle(_currStateData.data.currPosition,  _currStateData.data.position, _currStateData.data.currDirection, _currStateData.data.targetDirection, DIST_ALMOST_EPSILON, ANGLE_ALMOST_EPSILON))  {
            protectedFuns.executeEventCallbacks('onTargetAlmostReached', null);
            stateMachine.setCanChangeState(true);
        }

        var MAX_LERP_T = 0.1;
        _currStateData.data.currLerpT = _currStateData.data.currLerpT + (MAX_LERP_T - _currStateData.data.currLerpT) * 1.0 * _dt;
        if (_currStateData.data.currLerpT > MAX_LERP_T) {
            _currStateData.data.currLerpT = MAX_LERP_T;
        }

        protectedVars.camera.setPosition(_currStateData.data.currPosition);
        protectedVars.camera.setRotation(_currStateData.data.currOrientation);
    }

    function moveToPositionEnd(_endingStateData, _nextState)    {

    }

    function checkDistAngle(_pos, _targetPos, _dir, _targetDir, _distEpsilon, _angleEpsilon)   {
        var positionReached = false;
        var dist = (((new pc.Vec3).copy(_pos)).sub(_targetPos)).length();
        if (dist <= _distEpsilon) {
            positionReached = true;
        }

        if (positionReached)    {
            if (SmartVizX.Utils.angle(_dir, _targetDir) <= _angleEpsilon)    {
                return true;
            }
        }

        return false;
    }

    function attachToNodeBegin(_endedStateData, _startingStateData, _startData)    {
        _startingStateData.data['entity'] = _startData.entity;
        protectedVars.camera.setPosition(_startData.entity.getPosition());
        protectedVars.camera.setRotation(_startData.entity.getRotation());
    }

    function attachToNodeUpdate(_currStateData, _dt)   {
        protectedVars.camera.setPosition(_currStateData.data.entity.getPosition());
        protectedVars.camera.setRotation(_currStateData.data.entity.getRotation());
    }

    function attachToNodeEnd(_endingStateData, _nextState)  {
        _endingStateData.data['entity'] = null;
    }

    function pannoTourCameraBegin(_endedStateData, _startingStateData, _startData) {
        inputHandler.addOnEvent('onTouchMove', onTouchMove);
        pannoTourCameraEulerAngles.set(0, 0, 0);
        transitionToIdle = false;
    }

    function pannoTourCameraUpdate(_currStateData, _dt)    {
        protectedVars.camera.setLocalEulerAngles(pannoTourCameraEulerAngles.x, pannoTourCameraEulerAngles.y, pannoTourCameraEulerAngles.z);
    }

    function pannoTourCameraEnd(_endingStateData, _nextState)   {
        inputHandler.removeOnEvent(onTouchMove);
    }

    scope.ViViZCameraController_setPannoTourStatePauseInternal = function(_pause)   {
        pannoTourStatePaused = _pause;
    }

    scope.ViViZCameraController_setPannoTourStateYawPitchInternal = function(_yaw, _pitch)  {
        pannoTourCameraEulerAngles.x = _pitch;
        pannoTourCameraEulerAngles.y = _yaw;
        protectedVars.camera.setLocalEulerAngles(pannoTourCameraEulerAngles.x, pannoTourCameraEulerAngles.y, pannoTourCameraEulerAngles.z);
    }

    scope.ViViZCameraController_getPannoTourStateYawPitchInternal = function()  {
        return {yaw: pannoTourCameraEulerAngles.y, pitch: pannoTourCameraEulerAngles.x};
    }

    function onTouchMove(_eventData)  {
        if (!pannoTourStatePaused)  {
            var movementX = _eventData['deltaX'];
            var movementY = _eventData['deltaY'];

            pannoTourCameraEulerAngles.x -= movementY * pannoTourSensitivity;
            pannoTourCameraEulerAngles.y -= movementX * pannoTourSensitivity;

            pannoTourCameraEulerAngles.x = ((pannoTourCameraEulerAngles.x % 360.0) + 360.0) % 360.0;
            pannoTourCameraEulerAngles.y = ((pannoTourCameraEulerAngles.y % 360.0) + 360.0) % 360.0;
        }
    }
}

SmartVizX.ViViZCameraController.prototype = Object.create(SmartVizX.CameraController.prototype);
SmartVizX.ViViZCameraController.prototype.constructor = SmartVizX.ViViZCameraController;

SmartVizX.ViViZCameraController.prototype.update = function(_delta_time) {
    this.ViViZCameraController_updateInternal(_delta_time);
}

SmartVizX.ViViZCameraController.prototype.destroy = function() {
    SmartVizX.CameraController.prototype.destroy.call(this);
    this.ViViZCameraController_destroyInternal();
};

SmartVizX.ViViZCameraController.prototype.setEnabled = function(_enabled) {
    this.ViViZCameraController_setEnabledInternal(_enabled);
    SmartVizX.CameraController.prototype.setEnabled.call(this, _enabled);
};

SmartVizX.ViViZCameraController.prototype.moveToPositionOrientation = function(position, orientation) {
    this.ViViZCameraController_moveToPositionOrientationInternal(position, orientation);
}

SmartVizX.ViViZCameraController.prototype.setPositionOrientation = function(position, orientation) {
    this.ViViZCameraController_setPositionOrientationInternal(position, orientation);
}

SmartVizX.ViViZCameraController.prototype.followPath = function(_path, _options)  {
    this.ViViZCameraController_followPathInternal(_path, _options);
}

SmartVizX.ViViZCameraController.prototype.getPosition = function()  {
    return this.ViViZCameraController_getPositionInternal();
}

SmartVizX.ViViZCameraController.prototype.getEulerAngles = function()  {
    return this.ViViZCameraController_getEulerAnglesInternal();
}

SmartVizX.ViViZCameraController.prototype.getRotation = function()  {
    return this.ViViZCameraController_getRotationInternal();
}

SmartVizX.ViViZCameraController.prototype.attachToEntity = function(_attachEntity) {
    this.ViViZCameraController_attachToEntityInternal(_attachEntity);
}

SmartVizX.ViViZCameraController.prototype.getFollowPathSnapshot = function() {
    return this.ViViZCameraController_getFollowPathSnapshotInternal();
}

SmartVizX.ViViZCameraController.prototype.getCameraEntity = function()  {
    return this.ViViZCameraController_getCameraEntityInternal();
}

SmartVizX.ViViZCameraController.prototype.setPannoCamera = function()  {
    return this.ViViZCameraController_setPannoCameraInternal();
}

SmartVizX.ViViZCameraController.prototype.setPannoTourStatePause = function(_pause)  {
    return this.ViViZCameraController_setPannoTourStatePauseInternal(_pause);
}

SmartVizX.ViViZCameraController.prototype.setPannoTourStateYawPitch = function(_yaw, _pitch)  {
    this.ViViZCameraController_setPannoTourStateYawPitchInternal(_yaw, _pitch);
}

SmartVizX.ViViZCameraController.prototype.getPannoTourStateYawPitch = function()  {
    return this.ViViZCameraController_getPannoTourStateYawPitchInternal();
}
