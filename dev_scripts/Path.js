'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

var DEFAULT_SPEED = 0.5;
var DEFAULT_ACCELERATION = 0.1;
var DEFAULT_DIST_EPSILON = 0.005;

SmartVizX.Path = function(_nodesArray, _strtNode, _endNode, _fllwSpd, _fllwAcceln, _distEpsilon, _debugConeSize) {
    var pathNodes = _nodesArray;
    var startNode = _strtNode;
    var endNode = _endNode;
    var followSpeed = _fllwSpd && _fllwSpd > 0.0 ? _fllwSpd : DEFAULT_SPEED;
    var followAcceleration = _fllwAcceln && _fllwAcceln > 0.0 ? _fllwAcceln : DEFAULT_ACCELERATION;
    var distanceEpsilon = _distEpsilon && _distEpsilon > 0.0 ? _distEpsilon : DEFAULT_DIST_EPSILON;

    var debugMeshParent = null;
    var lineVerts = null;
    var debugLine = null;
    var debugCones = null;
    var maxDist = 0.0;
    var distToNextNodeArray = null;

    var debugConeSize = _debugConeSize;

    var scope = this;

    (function() {
        if (SmartVizX.Settings.showDebugPath) {
            if (debugMeshParent == null || debugMeshParent == undefined) {
                debugMeshParent = new pc.Entity();

                var tempQuat1 = new pc.Quat();//setFromUnitVectors(tempVec1, tempVec2);
                tempQuat1.setFromAxisAngle(pc.Vec3.RIGHT, -90.0);

                var nodecount = pathNodes.length;
                lineVerts = [];
                for (var i = 0; i < nodecount; i++) {
                    lineVerts.push(pathNodes[i].getPosition());
                    createDebugCone(pathNodes[i], tempQuat1);
                }

                SmartVizX.Settings.debugMeshPool.addDebugMesh(debugMeshParent);
                debugMeshParent.enabled = false;
            }
        }
        computeDistances();
    })();

    function computeDistances() {
        if (distToNextNodeArray == null || distToNextNodeArray == undefined) {
            maxDist = 0.0;
            var tempVec1 = new pc.Vec3(0.0, 0.0, 0.0);
            var tempVec2 = new pc.Vec3(0.0, 0.0, 0.0);

            distToNextNodeArray = [];
            var nodecount = pathNodes.length;
            for (var i = 0; i < nodecount - 1; i++) {
                var currNode = pathNodes[i];
                var nextNode = pathNodes[i + 1];

                tempVec1.copy(currNode.getPosition());
                tempVec2.copy(nextNode.getPosition());

                tempVec2.sub(tempVec1);

                var distToNext = tempVec2.length();

                distToNextNodeArray.push(distToNext);
                maxDist += distToNext;
            }

            distToNextNodeArray.push(0);
        }
    }

    function createDebugCone(_entity, _extraRot) {
        if (SmartVizX.Settings.showDebugPath) {
            if (debugConeSize == undefined || debugConeSize == null)  {
                debugConeSize = 1.0;
            }
            if (debugCones == null) {
                debugCones = [];
            }

            var entity = new pc.Entity();
            entity.addComponent("model", {
                type: "cone"
            });

            entity.model.model.meshInstances[0].material = SmartVizX.Settings.debugPathConeMaterial;
            debugCones.push(entity);

            var newRot = new pc.Quat();
            newRot.copy(_entity.getRotation());
            newRot.mul(_extraRot);
            entity.setRotation(newRot);

            var tempVec1 = new pc.Vec3(0.0, 0.0, 0.0);
            tempVec1.copy(_entity.getPosition());

            var rot = entity.getRotation();
            var tempVec2 = rot.transformVector(pc.Vec3.UP);
            tempVec2.scale(-1 * debugConeSize);
            tempVec1.add(tempVec2);

            entity.setPosition(tempVec1);
            entity.setLocalScale(new pc.Vec3(1.0 * debugConeSize, 2.0 * debugConeSize, 1.0 * debugConeSize));

            debugMeshParent.addChild(entity);
        }
    }

    scope.Path_getNodeCountInternal = function() {
        return pathNodes.length;
    }

    scope.Path_getNodeInternal = function(index) {
        var nodeCount = pathNodes.length;
        if (index >= 0 && index < nodeCount) {
            return pathNodes[index];
        }

        return null;s
    }

    scope.Path_getStartNodeInternal = function() {
        return startNode;
    }

    scope.Path_getEndNodeInternal = function() {
        return endNode;
    }

    scope.Path_setDebugPathVisibleInternal = function(_visible) {
        if (debugMeshParent) {
            debugMeshParent.enabled = _visible;
        }
    }

    scope.Path_updateInternal = function(_dt) {
        if (SmartVizX.Settings.showDebugPath) {
            if (lineVerts && lineVerts.length > 1)  {
                SmartVizX.Settings.drawDebugLine(lineVerts, SmartVizX.Settings.PathLineColor, true);
            }
        }
    }

    scope.Path_destroyInternal = function() {
        if (debugMeshParent) {
            SmartVizX.Settings.debugMeshPool.removeDebugMesh(debugMeshParent);

            for (var i = 0; i < debugCones.length; i++) {
                debugMeshParent.removeChild(debugCones[i]);
                debugCones[i].destroy();
            }

            debugMeshParent = null;
            lineVerts = null;
            debugLine = null;
            debugCones = null;
            debugCones = null;
        }
    }

    scope.Path_getFollowSpeedInternal = function() {
        return followSpeed;
    }

    scope.Path_getFollowAccelerationInternal = function() {
        return followAcceleration;
    }

    scope.Path_getDistanceEpsilonInternal = function() {
        return distanceEpsilon;
    }

    scope.Path_getTotalDistInternal = function() {
        return maxDist;
    }

    scope.Path_getDistBetweenInternal = function(startInd, endInd) {
        if (distToNextNodeArray && startInd < distToNextNodeArray.length && endInd < distToNextNodeArray.length) {
            var currStart = startInd <= endInd ? startInd : endInd;
            var currEnd = startInd <= endInd ? endInd : startInd;

            var distance = 0;

            for (var i = currStart; i < currEnd; i++) {
                distance += distToNextNodeArray[i];
            }

            return distance;
        }
        return 0.0;
    }
    //
}

SmartVizX.Path.prototype.getNodeCount = function() {
    return this.Path_getNodeCountInternal();
}

SmartVizX.Path.prototype.getNode = function(index) {
    return this.Path_getNodeInternal(index);
}

SmartVizX.Path.prototype.getStartNode = function() {
    return this.Path_getStartNodeInternal();
}

SmartVizX.Path.prototype.getEndNode = function() {
    return this.Path_getEndNodeInternal();
}

SmartVizX.Path.prototype.setDebugPathVisible = function(_visible) {
    return this.Path_setDebugPathVisibleInternal(_visible);
}

SmartVizX.Path.prototype.update = function(_dt) {
    return this.Path_updateInternal(_dt);
}

SmartVizX.Path.prototype.getFollowSpeed = function() {
    return this.Path_getFollowSpeedInternal();
}

SmartVizX.Path.prototype.getFollowAcceleration = function() {
    return this.Path_getFollowAccelerationInternal();
}

SmartVizX.Path.prototype.getDistanceEpsilon = function() {
    return this.Path_getDistanceEpsilonInternal();
}

SmartVizX.Path.prototype.getTotalDist = function() {
    return this.Path_getTotalDistInternal();
}

SmartVizX.Path.prototype.getDistBetween = function(startInd, endInd) {
    return this.Path_getDistBetweenInternal(startInd, endInd);
}

SmartVizX.Path.prototype.destroy = function() {
    return this.Path_destroyInternal();
}
