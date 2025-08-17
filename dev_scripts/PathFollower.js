'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

SmartVizX.PathFollower = function(_debugFollowerSize) {
    var protectedVars = {};
    var protectedFuns = {};
    SmartVizX.EventHandler.call(this, protectedVars, protectedFuns);

    var followNode = null;
    var transformPath = null;
    var startFollowing = false;
    var currTargetNode = -1;
    var maxSpeed = 0;
    var acceleration = 0;
    var distanceEpsilon = 0;
    var currSpeed = 0.0;
    var currentNodeRotation = new pc.Quat();
    var currentDirection = new pc.Vec3;
    var totalDistToNextNode = 0.0;
    var stopping = false;
    var stoppingDeccln = 0.0;
    var startInd = 0;
    var totalDistance = 0;
    var reverse = false;
    var debugFollowerSize = _debugFollowerSize ? _debugFollowerSize : 1.0;

    var debugMesh;

    var scope = this;

    (function() {
        if (SmartVizX.Settings.showDebugPath) {
            debugMesh = new pc.Entity();
            debugMesh.addComponent("model", {
                type: "cone"
            });

            debugMesh.model.model.meshInstances[0].material = SmartVizX.Settings.debugPathFollowerMaterial;
            debugMesh.enabled = true;
            debugMesh.setLocalScale(new pc.Vec3(1.0 * debugFollowerSize, 2.0 * debugFollowerSize, 1.0 * debugFollowerSize));
            SmartVizX.Settings.debugMeshPool.addDebugMesh(debugMesh);
        }
    })();

    scope.PathFollower_startFollowingInternal = function(_path, _options) {
        //{currTargetNode:currTargetNode, reverse:reverse, currPosition:followNode.getWorldPosition(), currOrientation:followNode.getWorldOrientation() };
        followNode = _options['followNode'];
        if (followNode && followNode instanceof pc.Entity) {
            transformPath = _path;
            reverse = _options['reverse'] ? _options['reverse'] : false;
            currSpeed = 0.0;
            maxSpeed = _path.getFollowSpeed();
            acceleration = _path.getFollowAcceleration();
            distanceEpsilon = _path.getDistanceEpsilon();
            currTargetNode = _options['currTargetNode'] ? _options['currTargetNode'] : (reverse ? transformPath.getNodeCount() : -1);
            stopping = false;
            totalDistance = _path.getTotalDist();
            startInd = reverse ? transformPath.getNodeCount() - 1 : 0;
            currentNodeRotation.copy(pc.Quat.IDENTITY);

            if (_options['speed'] && _options['speed'] > 0.0) {
                maxSpeed = _options['speed'];
            }

            if (_options['acceleratoin'] && _options['acceleration'] > 0.0) {
                acceleration = _options['acceleration'];
            }

            if (_options['distanceEpsilon'] && _options['distanceEpsilon'] > 0.0) {
                distanceEpsilon = _options['distanceEpsilon'];
            }

            var incNode = true;

            if (_options['currPosition']) {
                var pos = _options['currPosition'];
                var rot = new pc.Quat();
                rot.copy(pc.Quat.IDENTITY);
                if (_options['currOrientation']) {
                    rot.copy(_options['currOrientation']);
                }
                followNode.setPosition(pos);
                followNode.setRotation(rot);
                incNode = false;
            } else if (_options['setToInitialPosOrt']) {
                var nodeCount = transformPath.getNodeCount();
                var targetNode = reverse ? transformPath.getNode(nodeCount - 1) : transformPath.getNode(0);
                followNode.setPosition(targetNode.getPosition());
                followNode.setRotation(targetNode.getRotation());
            }

            startFollowing = initNextTargetNode(incNode);
        }
    }

    var tempVec1 = new pc.Vec3();
    var tempVec2 = new pc.Vec3();
    var tempVec3 = new pc.Vec3();
    var tempQuat1 = new pc.Quat();
    var tempQuat2 = new pc.Quat();
    scope.PathFollower_updateInternal = function(_dt) {
        if (startFollowing) {
            if (currentTargetReached()) {
                protectedFuns.executeEventCallbacks('onNodeReached', {
                    index: currTargetNode
                });
                startFollowing = initNextTargetNode(true);
                if (!startFollowing) {
                    protectedFuns.executeEventCallbacks('onPathEnd', null);
                    return;
                }
            }

            if (stopping && currSpeed <= 0.0) {
                startFollowing = false;
                protectedFuns.executeEventCallbacks('onPathEnd', null);
                return;
            }

            var currAccl = acceleration;

            if (stopping) {
                currAccl = stoppingDeccln;
            }

            currSpeed += currAccl * _dt;
            if (currSpeed > maxSpeed) {
                currSpeed = maxSpeed;
            }

            var targetNode = transformPath.getNode(currTargetNode);

            tempVec1.copy(followNode.getPosition());

            tempVec2.copy(currentDirection);
            tempVec2.scale(currSpeed * _dt);

            tempVec1.add(tempVec2);

            tempVec3.copy(targetNode.getPosition());
            tempVec3.sub(tempVec1);

            var currDist = tempVec3.length();
            var ratio = 0.0;
            if (totalDistToNextNode > 0.0) {
                ratio = 1.0 - currDist / totalDistToNextNode;
            }

            tempQuat1.slerp(currentNodeRotation, targetNode.getRotation(), ratio);
            followNode.setPosition(tempVec1);
            followNode.setRotation(tempQuat1);

            if (stopping == false && ((!reverse && currTargetNode > 0) || (reverse && currTargetNode >= 0)) &&
                ((!reverse && currTargetNode < transformPath.getNodeCount()) || (reverse && currTargetNode < (transformPath.getNodeCount() - 1)))) {

                var currIndex = reverse ? currTargetNode + 1 : currTargetNode - 1;
                var currNode = transformPath.getNode(currIndex);
                tempVec1.copy(currNode.getPosition());
                var distFromStart = (tempVec1.sub(followNode.getPosition())).length();
                /*if (currTargetNode == 0)    {
                    var p = 0;
                    p++;
                }*/
                if ((!reverse && currTargetNode > 0) || (reverse && currTargetNode >= 0)) {
                    distFromStart += transformPath.getDistBetween(startInd, currIndex);
                }

                //console.log('Dist from Start : ' + distFromStart + ', TotalDist : ' + totalDistance + ', target node : ' + currTargetNode);

                if (distFromStart >= totalDistance * 0.5) {
                    var distRemaining = totalDistance - distFromStart;
                    var distToStop = SmartVizX.Utils.getDistToStop(currSpeed, currAccl);
                    if (distToStop >= distRemaining) {
                        stopping = true;
                        stoppingDeccln = -SmartVizX.Utils.getDeacceleration(distToStop, currSpeed);
                    }
                }
            }

            updateDebugDraw();
        }
    }

    scope.PathFollower_setDebugFollowerVisibleInternal = function(_visible) {
        debugMesh.enabled = _visible;
    }

    scope.PathFollower_getCurrentDataInternal = function() {
        var data = {
            currTargetNode: currTargetNode,
            reverse: reverse,
            currPosition: followNode.getPosition(),
            currOrientation: followNode.getRotation()
        };

        return data;
    }

    scope.PathFollower_getPositionInternal = function() {
        return followNode ? followNode.getPosition() : pc.Vec3.ZERO.clone();
    }

    scope.PathFollower_getRotationInternal = function() {
        return followNode ? followNode.getRotation() : pc.Quat.IDENTITY.clone();
    }

    scope.PathFollower_getSnapshotInternal = function() {
        var snapshot = {followNode: followNode, transformPath: transformPath, startFollowing: startFollowing, currTargetNode: currTargetNode, maxSpeed: maxSpeed, acceleration: acceleration,
                    distanceEpsilon: distanceEpsilon, currSpeed: currSpeed, currentNodeRotation: currentNodeRotation.clone(), currentDirection: currentDirection.clone(),
                    totalDistToNextNode: totalDistToNextNode, stopping: stopping, stoppingDeccln: stoppingDeccln, startInd: startInd, totalDistance: totalDistance, reverse: reverse,
                    followNodePos:followNode.getPosition(), followNodeRotation: followNode.getRotation()};

        return snapshot;
    }

    scope.PathFollower_setSnapshotInternal = function(_snapshot)    {
        followNode = _snapshot.followNode;
        transformPath = _snapshot.transformPath;
        startFollowing = _snapshot.startFollowing;
        currTargetNode = _snapshot.currTargetNode;
        maxSpeed = _snapshot.maxSpeed;
        acceleration = _snapshot.acceleration;
        distanceEpsilon = _snapshot.distanceEpsilon;
        currSpeed = _snapshot.currSpeed;
        currentNodeRotation = _snapshot.currentNodeRotation;
        currentDirection = _snapshot.currentDirection;
        totalDistToNextNode = _snapshot.totalDistToNextNode;
        stopping = _snapshot.stopping;
        stoppingDeccln = _snapshot.stoppingDeccln;
        startInd = _snapshot.startInd;
        totalDistance = _snapshot.totalDistance;
        reverse = _snapshot.reverse;
        followNode.setPosition(_snapshot.followNodePos);
        followNode.setRotation(_snapshot.followNodeRotation);

        scope.PathFollower_updateInternal(0.0);
    }

    function initNextTargetNode(_incNode) {
        if (_incNode) {
            if (reverse) {
                currTargetNode--;
            } else {
                currTargetNode++;
            }
        }
        var targetNode = transformPath.getNode(currTargetNode);
        if (targetNode) {
            currentDirection.copy(targetNode.getPosition());
            currentDirection.sub(followNode.getPosition());
            totalDistToNextNode = currentDirection.length();
            currentDirection.normalize();

            //if (currTargetNode == 0)    {
            currentNodeRotation.copy(followNode.getRotation());
            //}
            /*else {
                var currNode = transformPath.getNode(currTargetNode-1);
                currentNodeRotation.copy(currNode.getWorldOrientation());
            }*/

            return true;
        }

        return false;
    }

    function currentTargetReached() {
        var targetNode = transformPath.getNode(currTargetNode);

        var temp = new pc.Vec3();
        temp.copy(targetNode.getPosition());
        temp.sub(followNode.getPosition());

        var distanceLeft = temp.length();
        if (distanceLeft <= distanceEpsilon || temp.dot(currentDirection) <= 0.0) {
            return true;
        }

        return false;
    }

    function updateDebugDraw() {
        if (SmartVizX.Settings.showDebugPath && debugMesh) {
            tempQuat2.copy(followNode.getRotation());
            tempQuat1.setFromAxisAngle(pc.Vec3.RIGHT, -90.0);
            tempQuat2.mul(tempQuat1);

            var temp = tempQuat2.transformVector(pc.Vec3.UP);
            temp.scale(-1.0 * debugFollowerSize);
            tempVec1.copy(followNode.getPosition());
            tempVec1.add(temp);

            debugMesh.setPosition(tempVec1);
            debugMesh.setRotation(tempQuat2);
        }
    }
}

SmartVizX.PathFollower.prototype = Object.create(SmartVizX.EventHandler.prototype);
SmartVizX.PathFollower.prototype.constructor = SmartVizX.PathFollower;

SmartVizX.PathFollower.prototype.update = function(_dt) {
    SmartVizX.EventHandler.prototype.update.call(this, _dt);
    this.PathFollower_updateInternal(_dt);
}

SmartVizX.PathFollower.prototype.setEnabled = function(_enabled) {
    SmartVizX.EventHandler.prototype.setEnabled.call(this, _enabled);
};

SmartVizX.PathFollower.prototype.getEnabled = function() {
    return SmartVizX.EventHandler.prototype.getEnabled.call(this);
};

SmartVizX.PathFollower.prototype.dispose = function() {
    SmartVizX.EventHandler.prototype.dispose.call(this);
};

SmartVizX.PathFollower.prototype.startFollowing = function(_path, _options) {
    this.PathFollower_startFollowingInternal(_path, _options);
};

SmartVizX.PathFollower.prototype.setDebugFollowerVisible = function(_visible) {
    return this.PathFollower_setDebugFollowerVisibleInternal(_visible);
}

SmartVizX.PathFollower.prototype.getCurrentData = function() {
    return this.PathFollower_getCurrentDataInternal();
}

SmartVizX.PathFollower.prototype.getPosition = function() {
    return this.PathFollower_getPositionInternal();
}

SmartVizX.PathFollower.prototype.getRotation = function() {
    return this.PathFollower_getRotationInternal();
}

SmartVizX.PathFollower.prototype.getSnapshot = function() {
    return this.PathFollower_getSnapshotInternal();
}

SmartVizX.PathFollower.prototype.setSnapshot = function(_snapshot) {
    this.PathFollower_setSnapshotInternal(_snapshot);
}
