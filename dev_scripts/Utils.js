'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.Utils =  function()    {

};

SmartVizX.Utils.EPSILON = 0.00001;

SmartVizX.Utils.getStringFromInt8Array = function(_int8Array)  {
    var string = '';
    var count = _int8Array.length;
    for ( var index = 0; index < count; index ++ ) {
        string += String.fromCharCode(_int8Array[index]);
    }

    return SmartVizX.Utils.trimNull(string);
}

SmartVizX.Utils.trimNull = function(_str) {
    var c = _str.indexOf('\0');
    if ( c > -1 ) {
        return _str.substr(0, c);
    }
    return _str;
}

SmartVizX.Utils.isAnyNumberNaN = function(_valuesArr)   {
    var count = _valuesArr.length;
    for (var i = 0; i < count; i++) {
        if (isNaN(_valuesArr[i]))
            return true;
    }

    return false;
}

SmartVizX.Utils.getVectorValues = function(_str) {
    var result = [];
    var start = 0;
    var end = 0;
    while( end < _str.length ) {
        end = _str.indexOf(' ', start );
        if( end === -1 ) {
            end = _str.length;
        }
        var num =  parseFloat( _str.substring( start, end ) );
        if( num != undefined && num != NaN)    {
            result.push( num );
        }
        start = end + 1;
    }
    return result;
}

SmartVizX.Utils.parseVector = function(_floatArrStr) {
    var values = SmartVizX.Utils.getVectorValues(_floatArrStr);
    if (values.length >= 4)    {
        return new pc.Vec4(values[0], values[1], values[2], values[3]);
    }
    else if (values.length >= 3)    {
        return new pc.Vec3(values[0], values[1], values[2]);
    }
    else if (values.length >= 2) {
        return new pc.Vec2(values[0], values[1]);
    }
    else if (values.length >= 1) {
        return values[0];
    }

    return undefined;
}

SmartVizX.Utils.loadAttributes = function(_xmlNode)  {
    var attributes = {};

    for (var i = 0 ; i < _xmlNode.attributes.length; i++)   {
        var attrib = _xmlNode.attributes[i];
        var result = SmartVizX.Utils.getVectorValues(attrib.value);
        var attribValue = attrib.value;
        if ( SmartVizX.Utils.isAnyNumberNaN(result) == false)   {
            if (result.length >= 4)
                attribValue = new pc.Quat(result[0], result[1], result[2], result[3]);
            else if (result.length == 3)
                attribValue = new pc.Vec3(result[0], result[1], result[2]);
            else if (result.length == 2)
                attribValue = new pc.Vec2(result[0], result[1]);
            else if (result.length == 1 )
                attribValue = result[0];
        }

        attributes[attrib.name] = attribValue;
    }

    return attributes;
}

SmartVizX.Utils.createEntity = function(_xmlNode, _rootNode)   {
    var data = {};

    if (_xmlNode)    {
        var instanceName = _xmlNode.getAttribute('name');
        var sceneName = _xmlNode.getAttribute('sourceScene');
        var pos = SmartVizX.Utils.getVector(_xmlNode.getAttribute('position'));
        var rot = SmartVizX.Utils.getQuaternion(_xmlNode.getAttribute('rotation'));
        var scale = SmartVizX.Utils.getVector(_xmlNode.getAttribute('scale'));
        var visible = SmartVizX.Utils.getBool(_xmlNode.getAttribute('visible'));
        var castShadows = _xmlNode.getAttribute('castShadows') ? _xmlNode.getAttribute('castShadows') : false;
        var receiveShadows = _xmlNode.getAttribute('receiveShadows') ? _xmlNode.getAttribute('receiveShadows') : false;

        var displayText = _xmlNode.getAttribute('displayText') ? _xmlNode.getAttribute('displayText') : null;
        data = {name:instanceName, sceneName:sceneName, position:pos, rotation:rot, scale:scale, visible:visible, displayText:displayText, castShadows:castShadows, receiveShadows:receiveShadows};
    }
    else {
        //Main Scene
        data = {name:SmartVizX.Settings.MainSceneName, sceneName:SmartVizX.Settings.MainSceneName, position:new pc.Vec3(0.0, 0.0, 0.0), rotation:new pc.Quat(), scale:new pc.Vec3(1.0, 1.0, 1.0), visible:true};
    }

    var newEntity = new pc.Entity();

    newEntity.name = data.name;
    //console.log('Name:' + data.name);
    newEntity.setLocalPosition(data.position);
    newEntity.setLocalRotation(data.rotation);
    newEntity.setLocalScale(data.scale);
    //newEntity.enabled = data.visible;

    _rootNode.addChild(newEntity);

    return newEntity;
}

SmartVizX.Utils.setPhysicsToNode = function(_sceneNode, _xmlNode)    {
    for (var i = 0; i < SmartVizX.Settings.maxColliderCountPerNode; i++)   {
        var boxColliderStr = _xmlNode.getAttribute('BoxCollider' + i);
        if (boxColliderStr)    {
            var boxSize = SmartVizX.Utils.getVector(boxColliderStr);

            var boxColliderOffsetStr = _xmlNode.getAttribute('BoxColliderOffset' + i);
            var boxOffset = new pc.Vec3(0.0, 0.0, 0.0);

            if (boxColliderOffsetStr)  {
                boxOffset = SmartVizX.Utils.getVector(boxColliderOffsetStr);
            }

            //'radius' if present, it is either a cylinder or sphere
            //'height' if present with 'radius' then a cylinder otherwise sphere
            //'width' if present without the above then a cube
            //'width' and 'height' box with 'width' and 'height' and depth same as 'height'
            //'width', 'height' and 'depth' is a box
            //'material' physics material of the body
            //'mass' mass of the body
            //'fixedRotation' for fixed rotation

            //_entity.setPhysicsEnabled(true);
            //_entity.addPhysics({width:boxSize.x * 0.5, height:boxSize.y * 0.5, depth:boxSize.z * 0.5, material:SmartVizX.Settings.worldPhysicsMaterial, mass:0.0, offset:boxOffset});
            //SmartVizX.Utils.addPhysics(_entity, {width:boxSize.x * 0.5, height:boxSize.y * 0.5, depth:boxSize.z * 0.5, mass:0.0, offset:boxOffset});
            _sceneNode.addPhysics({width:boxSize.x * 0.5, height:boxSize.y * 0.5, depth:boxSize.z * 0.5, mass:0.0, offset:boxOffset});
            /*if (_entity.getCannonBody()) {
                _entity.getCannonBody().containerScene = scope;
                _entity.setPhysicsStatic();
            }*/
        }
    }
}

SmartVizX.Utils.setGeometryToEntity = function(_entity, _meshList)    {
    if (_entity && _meshList && _meshList.length > 0)    {
        var node = new pc.GraphNode();
        var model = new pc.Model();
        model.graph = node;

        var instances = [];

        for (var i = 0; i < _meshList.length; i++)	{
        	instances.push(new pc.MeshInstance(node, _meshList[i], SmartVizX.Settings.DefaultMaterial));
        }
        // Create a model to hold the cube mesh instance
        model.meshInstances = instances;

        var modelComponent = _entity.addComponent('model');
        _entity.model.model = model;
    }
}

SmartVizX.Utils.getVector = function(_str) {
    if (_str)    {
        var result = SmartVizX.Utils.getVectorValues(_str);
        return new pc.Vec3(result[0], result[1], result[2]);
    }
    return new pc.Vec3(0.0, 0.0, 0.0);
}

SmartVizX.Utils.getQuaternion = function(_str) {
    if (_str)    {
        var result = SmartVizX.Utils.getVectorValues(_str);
        return new pc.Quat(result[0], result[1], result[2], result[3]);
    }
    return new pc.Quat(0.0, 0.0, 0.0, 0.0);
}

SmartVizX.Utils.getBool = function(_val)    {
    if (_val)
        return !!JSON.parse(String(_val).toLowerCase());

    return false;
}

SmartVizX.Utils.getFloatValue = function(_valStr)   {
    if (_valStr && _valStr != '') {
        var num = parseFloat( _valStr );
        if (isFinite(num))
            return num;
    }

    return 0;
}

SmartVizX.Utils.isAllSceneTypesLoaded = function(_project, _sceneType) {
    var allSceneTypes = _project.getAllScenesByTypeName(SmartVizX.ApplicationSceneData.getSceneNameByID(_sceneType));
    if (allSceneTypes)  {
        var count = allSceneTypes.length;
        var allTypesLoaded = true;
        for (var i = 0; i < count; i++) {
            if (allSceneTypes[i].isSceneLoaded() === false) {
                allTypesLoaded = false;
                break;
            }
        }

        return allTypesLoaded;
    }

    return true;
}

SmartVizX.Utils.getDataArrayFromSceneData = function(_scene, _dataPath)   {
    var sceneData = _scene.getSceneData();
    if (sceneData)  {
        var pathNodes = _dataPath.split('/');
        if (pathNodes && pathNodes.length > 0)  {
            var returnData = [];
            var finalNode = sceneData;
            while(pathNodes.length > 0) {
                if (finalNode[pathNodes[0]])    {
                    finalNode = finalNode[pathNodes[0]];
                    pathNodes.splice(0, 1);
                }
                else {
                    return null;
                }
            }

            if (finalNode)  {
                if (Array.isArray(finalNode)) {
                    for (var i = 0; i < finalNode.length; i++)  {
                        returnData.push(finalNode[i]);
                    }
                }
                else {
                    returnData.push(finalNode);
                }
            }
            if (returnData && returnData.length > 0)
                return returnData;
        }
    }

    return null;
}

SmartVizX.Utils.getSceneNodeFromSceneData = function(_scene, _dataPath)    {
    var sceneDataArr = SmartVizX.Utils.getDataArrayFromSceneData(_scene, _dataPath);
    if (sceneDataArr)  {
        var resultDataArr = [];
        for (var i = 0; i < sceneDataArr.length; i++)  {
            var cameraData = sceneDataArr[i];
            if (cameraData && cameraData.attributes.sourceNode)   {
                var targetNodeName = cameraData.attributes.sourceNode;
                var entity = _scene.getEntityByName(targetNodeName);
                if (entity) {
                    var newResultData = {entity:entity};
                    resultDataArr.push(newResultData);
                }
            }
        }

        if (resultDataArr && resultDataArr.length > 0)
            return resultDataArr;
    }

    return null;
}

SmartVizX.Utils.getMapNodeFromSceneData = function(_scene)    {
    var sceneDataArr = SmartVizX.Utils.getDataArrayFromSceneData(_scene, 'map');
    if (sceneDataArr)  {
        var resultDataArr = [];
        for (var i = 0; i < sceneDataArr.length; i++)  {
            var cameraData = sceneDataArr[i];
            if (cameraData && cameraData.attributes.mapSource)   {
                var targetNodeName = cameraData.attributes.mapSource;
                var entity = _scene.getEntityByName(targetNodeName);
                if (entity) {
                    var newResultData = {entity:entity};
                    resultDataArr.push(newResultData);
                }
            }
        }

        if (resultDataArr && resultDataArr.length > 0)
            return resultDataArr;
    }

    return null;
}

SmartVizX.Utils.setMapNodeEnabledFromSceneData = function(_scene, _enabled) {
    var maps = SmartVizX.Utils.getMapNodeFromSceneData(_scene);
    if (maps && maps.length > 0)    {
        var count = maps.length;
        for (var m = 0; m < count; m++) {
            if (maps[m].entity) {
                maps[m].entity.enabled = _enabled;
            }
        }
    }
}

SmartVizX.Utils.getAllPathsDatasForScene = function(_scene, _debugConeSize)   {
    var sceneDataArr = SmartVizX.Utils.getDataArrayFromSceneData(_scene, 'PathDatas/Path');
    if (sceneDataArr && sceneDataArr.length > 0)    {
        var allPaths = [];
        var pathCount = sceneDataArr.length;
        for (var i = 0; i < pathCount; i++) {
            var currPathData = sceneDataArr[i];

            if (currPathData && currPathData.PathNode && currPathData.PathNode.length > 0)   {
                var startNode = null;
                var endNode = null;
                if (currPathData.attributes.startNode && currPathData.attributes.endNode && currPathData.attributes.startNode != "" && currPathData.attributes.endNode != "")   {
                    startNode = _scene.getEntityByName(currPathData.attributes.startNode);
                    endNode = _scene.getEntityByName(currPathData.attributes.endNode);
                }

                var speed = 0.0;
                var acceleration = 0.0;
                var distanceEpsilon = 0.0;

                if (currPathData.attributes.followSpeed)   {
                    speed = SmartVizX.Utils.getFloatValue(currPathData.attributes.followSpeed);
                }

                if (currPathData.attributes.followAcceleration)   {
                    acceleration = SmartVizX.Utils.getFloatValue(currPathData.attributes.followAcceleration);
                }

                if (currPathData.attributes.distanceEpsilon)   {
                    distanceEpsilon = SmartVizX.Utils.getFloatValue(currPathData.attributes.distanceEpsilon);
                }

                var pathNodesArray = [];
                var nodesCount = currPathData.PathNode.length;
                for (var n = 0; n < nodesCount; n++)    {
                    var currNode = _scene.getEntityByName(currPathData.PathNode[n].attributes.sourceNode);
                    if (currNode)   {
                        pathNodesArray.push(currNode);
                    }
                }

                if (pathNodesArray.length > 0)  {
                    var newPath = new SmartVizX.Path(pathNodesArray, startNode, endNode, speed, acceleration, distanceEpsilon, _debugConeSize);
                    allPaths.push(newPath);
                }
            }
        }

        return allPaths;
    }

    return null;
}

SmartVizX.Utils.destroyAllPaths = function(_pathArray) {
    if (_pathArray)  {
        var pathCount = _pathArray.length;
        for (var i = 0; i < pathCount; i++) {
            var currPath = _pathArray[i];
            currPath.destroy();
        }
    }
}

SmartVizX.Utils.setAllPathDebugVisible = function(_pathArray, _visible)   {
    if (_pathArray)  {
        var pathCount = _pathArray.length;
        for (var i = 0; i < pathCount; i++) {
            var currPath = _pathArray[i];
            currPath.setDebugPathVisible(_visible);
        }
    }
}

SmartVizX.Utils.getWalkthroughPathForScene = function(_scene, _debugConeSize)   {
    var pathDatasArray = SmartVizX.Utils.getDataArrayFromSceneData(_scene, 'WalkthroughPath');
    if (pathDatasArray && pathDatasArray.length > 0)  {
        var currPathData = pathDatasArray[0];
        if (currPathData && currPathData.PathNode && currPathData.PathNode.length > 0)   {

            var pathNodesArray = [];
            var nodesCount = currPathData.PathNode.length;
            for (var n = 0; n < nodesCount; n++)    {
                var currNode = _scene.getEntityByName(currPathData.PathNode[n].attributes.sourceNode);
                if (currNode)   {
                    pathNodesArray.push(currNode);
                }
            }

            var speed = 0.0;
            var acceleration = 0.0;
            var distanceEpsilon = 0.0;

            if (currPathData.attributes.followSpeed)   {
                speed = SmartVizX.Utils.getFloatValue(currPathData.attributes.followSpeed);
            }

            if (currPathData.attributes.followAcceleration)   {
                acceleration = SmartVizX.Utils.getFloatValue(currPathData.attributes.followAcceleration);
            }

            if (currPathData.attributes.distanceEpsilon)   {
                distanceEpsilon = SmartVizX.Utils.getFloatValue(currPathData.attributes.distanceEpsilon);
            }

            var newPath = new SmartVizX.Path(pathNodesArray, null, null, speed, acceleration, distanceEpsilon, _debugConeSize);

            return newPath;
        }
    }

    return null;
}

SmartVizX.Utils.getPath = function(_pathArray, _startNode, _endNode)   {
    var pathCount = _pathArray.length;
    for (var i = 0; i < pathCount; i++) {
        var currPath = _pathArray[i];
        if (currPath.getStartNode() == _startNode && currPath.getEndNode() == _endNode)   {
            return currPath;
        }
    }

    return null;
}

SmartVizX.Utils.switchView = function(_camController, _cameraDataArr, _currCameraIndex, _nextOrPrv, _lastEntity, _allPaths) {
    if (_cameraDataArr && _cameraDataArr.length > 0)  {
        if (_nextOrPrv)   {
            _currCameraIndex++;
            if (_currCameraIndex >= _cameraDataArr.length)
                _currCameraIndex = 0;
        }
        else {
            _currCameraIndex--;
            if (_currCameraIndex < 0)
                _currCameraIndex = _cameraDataArr.length - 1;
        }

        var cameraData = _cameraDataArr[_currCameraIndex];
        if (_camController instanceof SmartVizX.ViViZCameraController)   {
            var entity = cameraData['entity'];
            var path = null;
            var reverse = false;
            if (_allPaths)   {
                path = SmartVizX.Utils.getPath(_allPaths, _lastEntity, entity);
                if (path == null || path == undefined)  {
                    path = SmartVizX.Utils.getPath(_allPaths, entity, _lastEntity);
                    reverse = true;
                }
            }
            if (path)   {
                _camController.followPath(path, {setToInitialPosOrt:false, reverse:reverse});
            }
            else {
                var ort = SmartVizX.Utils.getCameraRotationFromEntity(entity);
                _camController.moveToPositionOrientation(entity.getPosition(), ort);
            }
            return {result:true, newCameraIndex:_currCameraIndex, currNode:entity};
        }
        else {
            return {result:false};
        }
    }

    return {result:false};
}

SmartVizX.Utils.getCameraRotationFromEntity = function(_entity)  {
    var ort = _entity.getRotation();
    var tempVec1 = new pc.Vec3(0, 0, -1);
    var tempVec1 = ort.transformVector(tempVec1);//direction;

    var mat = new pc.Mat4().setLookAt(tempVec1, pc.Vec3.ZERO, pc.Vec3.UP);

    var quat = new pc.Quat();
    quat.setFromMat4(mat);

    return quat;
}

SmartVizX.Utils.angle = function(_vec1, _vec2) {
    var dot = _vec1.dot(_vec2);
    dot = pc.math.clamp(dot, -1.0, 1.0);
    return Math.acos(dot);
}

SmartVizX.Utils.getDistToStop = function(_speed, _deccln)  {
    return (_speed * _speed)/ (2 * _deccln);
}

SmartVizX.Utils.getDeacceleration = function(_distance, _speed)  {
    return (_speed * _speed)/(2 * _distance);
}

SmartVizX.Utils.getSceneType = function(_scene) {
    return SmartVizX.ApplicationSceneData.getSceneIDByTypeName(_scene.getSceneTypeName());
}

SmartVizX.Utils.isSceneType = function(_scene, _sceneType)  {
    var localSceneType = SmartVizX.ApplicationSceneData.getSceneIDByTypeName(_scene.getSceneTypeName());
    return localSceneType === _sceneType;
}

SmartVizX.Utils.getImmediateChildScenesOfType = function(_scene, _type)   {
    var allChildScens = _scene.getAllChildScenes();
    var result = [];
    if (allChildScens)  {
        for (var i = 0; i < allChildScens.length; i++)  {
            if (allChildScens[i])   {
                if (SmartVizX.Utils.isSceneType(allChildScens[i], _type))  {
                    result.push(allChildScens[i]);
                }
            }
        }
    }

    return result;
}

SmartVizX.Utils.getRayFromCamera = function(_cameraEntity, _touchPos)  {
    var from = _cameraEntity.camera.screenToWorld(_touchPos.x, _touchPos.y, _cameraEntity.camera.nearClip);
    var to = _cameraEntity.camera.screenToWorld(_touchPos.x, _touchPos.y, _cameraEntity.camera.farClip);

    return {from:from, to:to};
}

SmartVizX.Utils.selectScene = function(_appInstance, _touchData, _outResult)   {
    if (_appInstance && _outResult && _appInstance.getProject() && _appInstance.getCurrentCameraController())    {
        if (!SmartVizX.Settings.enableRaycastintInDebugCamera && _appInstance.isDebugCameraEnabled && _appInstance.isDebugCameraEnabled())
            return false;

        var camController = _appInstance.getViViZCameraController();

        // Debug Code
        if ( SmartVizX.Settings.raycastInDebugCameraWithLastMainCameraRay == false && camController && camController.getEnabled() == false)   {
            if (SmartVizX.Utils.SelectSceneRayData != null)
                _touchData = null;
        }

        var cameraEntity = _appInstance.getCurrentCameraController().getCamera();
        var pcApp = _appInstance.getPCApp();
        if (cameraEntity && cameraEntity.camera && pcApp) {
            // --------------------------------------------------
            var rayData = null;
            if (_touchData != undefined && _touchData != null)  {
                rayData = SmartVizX.Utils.getRayFromCamera(cameraEntity, _touchData);
            }

            // Debug Code
            if (rayData != null)    {
                SmartVizX.Settings.SelectSceneRayData = rayData;
            }
            else {
                rayData = SmartVizX.Settings.SelectSceneRayData;
            }

            if (rayData)    {
                if (SmartVizX.Settings.enableDebugRays)  {
                    SmartVizX.Settings.addStoredDebugLine('SelectSceneDebugRay', rayData.from, rayData.to, SmartVizX.Settings.debugRayColor, false);
                }

                var result = pcApp.systems.rigidbody.raycastFirst(rayData.from, rayData.to);
                if (result) {
                    var pickedEntity = result.entity;
                    if (pickedEntity && pickedEntity.script && pickedEntity.script['SmartVizX.Scene'])    {
                        _outResult['entity'] = pickedEntity;
                        _outResult['scene'] = pickedEntity.script['SmartVizX.Scene'];
                        _outResult['sceneNode'] = pickedEntity.script['SmartVizX.SceneNode'];
                        _outResult['pos'] = undefined;

                        return true;
                    }
                }
            }
        }
    }

    return false;
}

SmartVizX.Utils.isChildSceneTypeLoaded = function(_scene, _sceneType) {
    var allSceneTypes = _scene.getAllScenesByTypeName(SmartVizX.ApplicationSceneData.getSceneNameByID(_sceneType), true);
    if (allSceneTypes)  {
        var count = allSceneTypes.length;
        var allTypesLoaded = true;
        for (var i = 0; i < count; i++) {
            if (allSceneTypes[i].isSceneLoaded() === false) {
                console.log('Scene Not Loaded : ' + allSceneTypes[i].entity.name);
                allTypesLoaded = false;
                break;
            }
        }

        return allTypesLoaded;
    }

    return false;
}

SmartVizX.Utils.determinant = function (_mat4) {

	var te = _mat4.data;

	var n11 = te[ 0 ], n12 = te[ 4 ], n13 = te[ 8 ], n14 = te[ 12 ];
	var n21 = te[ 1 ], n22 = te[ 5 ], n23 = te[ 9 ], n24 = te[ 13 ];
	var n31 = te[ 2 ], n32 = te[ 6 ], n33 = te[ 10 ], n34 = te[ 14 ];
	var n41 = te[ 3 ], n42 = te[ 7 ], n43 = te[ 11 ], n44 = te[ 15 ];

	//TODO: make this more efficient
	//( based on http://www.euclideanspace.com/maths/algebra/matrix/functions/inverse/fourD/index.htm )

	return (
		n41 * (
			+ n14 * n23 * n32
			 - n13 * n24 * n32
			 - n14 * n22 * n33
			 + n12 * n24 * n33
			 + n13 * n22 * n34
			 - n12 * n23 * n34
		) +
		n42 * (
			+ n11 * n23 * n34
			 - n11 * n24 * n33
			 + n14 * n21 * n33
			 - n13 * n21 * n34
			 + n13 * n24 * n31
			 - n14 * n23 * n31
		) +
		n43 * (
			+ n11 * n24 * n32
			 - n11 * n22 * n34
			 - n14 * n21 * n32
			 + n12 * n21 * n34
			 + n14 * n22 * n31
			 - n12 * n24 * n31
		) +
		n44 * (
			- n13 * n22 * n31
			 - n11 * n23 * n32
			 + n11 * n22 * n33
			 + n13 * n21 * n32
			 - n12 * n21 * n33
			 + n12 * n23 * n31
		)
	);

}

// Copied from https://gist.github.com/Starfys/aaaee80838d0e013c27d
// Slow functoin
SmartVizX.Utils.invSqrt = function(_number) {
    var i;
    var x2, y;
    const threehalfs = 1.5;

    x2 = _number * 0.5;
    y = _number;
    //evil floating bit level hacking
    var buf = new ArrayBuffer(4);
    (new Float32Array(buf))[0] = _number;
    i =  (new Uint32Array(buf))[0];
    i = (0x5f3759df - (i >> 1)); //What the fuck?
    (new Uint32Array(buf))[0] = i;
    y = (new Float32Array(buf))[0];
    y  = y * ( threehalfs - ( x2 * y * y ) );   // 1st iteration
    y  = y * ( threehalfs - ( x2 * y * y ) );   // 2nd iteration, this can be removed

    return y;
}

// Taken from Ogre engine. Seems doesn't work. keeping it for future use.
SmartVizX.Utils.QDUDecomposition = function(_mat3, _kQ, _kD, _kU)  {
    // Factor M = QR = QDU where Q is orthogonal, D is diagonal,
    // and U is upper triangular with ones on its diagonal.  Algorithm uses
    // Gram-Schmidt orthogonalization (the QR algorithm).
    //
    // If M = [ m0 | m1 | m2 ] and Q = [ q0 | q1 | q2 ], then
    //
    //   q0 = m0/|m0|
    //   q1 = (m1-(q0*m1)q0)/|m1-(q0*m1)q0|
    //   q2 = (m2-(q0*m2)q0-(q1*m2)q1)/|m2-(q0*m2)q0-(q1*m2)q1|
    //
    // where |V| indicates length of vector V and A*B indicates dot
    // product of vectors A and B.  The matrix R has entries
    //
    //   r00 = q0*m0  r01 = q0*m1  r02 = q0*m2
    //   r10 = 0      r11 = q1*m1  r12 = q1*m2
    //   r20 = 0      r21 = 0      r22 = q2*m2
    //
    // so D = diag(r00,r11,r22) and U has entries u01 = r01/r00,
    // u02 = r02/r00, and u12 = r12/r11.

    // Q = rotation
    // D = scaling
    // U = shear

    // D stores the three diagonal entries r00, r11, r22
    // U stores the entries U[0] = u01, U[1] = u02, U[2] = u12

    function getElm(_mat, _i, _j)   {
        if (_mat instanceof pc.Mat3)    {
            return _mat.data[_j * 3 + _i];
        }
    }

    function setElm(_mat, _i, _j, _value)   {
        if (_mat instanceof pc.Mat3)    {
            _mat.data[_j * 3 + _i] = _value;
        }
    }

    // build orthogonal matrix Q
    var fInvLength = SmartVizX.Utils.invSqrt(getElm(_mat3, 0, 0)*getElm(_mat3, 0, 0) + getElm(_mat3, 1, 0)*getElm(_mat3, 1, 0) + getElm(_mat3, 2, 0)*getElm(_mat3, 2, 0));

    setElm(_kQ, 0, 0, getElm(_mat3, 0, 0)*fInvLength);
    setElm(_kQ, 1, 0, getElm(_mat3, 1, 0)*fInvLength);
    setElm(_kQ, 2, 0, getElm(_mat3, 2, 0)*fInvLength);

    var fDot = getElm(_kQ, 0, 0)*getElm(_mat3, 0, 1) + getElm(_kQ, 1, 0)*getElm(_mat3, 1, 1) + getElm(_kQ, 2, 0)*getElm(_mat3, 2, 1);

    setElm(_kQ, 0, 1, getElm(_mat3, 0, 1)-fDot*getElm(_kQ, 0, 0));
    setElm(_kQ, 1, 1, getElm(_mat3, 1, 1)-fDot*getElm(_kQ, 1, 0));
    setElm(_kQ, 2, 1, getElm(_mat3, 2, 1)-fDot*getElm(_kQ, 2, 0));

    fInvLength = SmartVizX.Utils.invSqrt(getElm(_kQ, 0, 1)*getElm(_kQ, 0, 1) + getElm(_kQ, 1, 1)*getElm(_kQ, 1, 1) + getElm(_kQ, 2, 1)*getElm(_kQ, 2, 1));

    setElm(_kQ, 0, 1, getElm(_kQ, 0, 1) * fInvLength);
    setElm(_kQ, 1, 1, getElm(_kQ, 1, 1) * fInvLength);
    setElm(_kQ, 2, 1, getElm(_kQ, 2, 1) * fInvLength);

    fDot = getElm(_kQ, 0, 0)*getElm(_mat3, 0, 2) + getElm(_kQ, 1, 0)*getElm(_mat3, 1, 2) + getElm(_kQ, 2, 0)*getElm(_mat3, 2, 2);

    setElm(_kQ, 0, 2, getElm(_mat3, 0, 2)-fDot*getElm(_kQ, 0, 0));
    setElm(_kQ, 1, 2, getElm(_mat3, 1, 2)-fDot*getElm(_kQ, 1, 0));
    setElm(_kQ, 2, 2, getElm(_mat3, 2, 2)-fDot*getElm(_kQ, 2, 0));

    fDot = getElm(_kQ, 0, 1)*getElm(_mat3, 0, 2) + getElm(_kQ, 1, 1)*getElm(_mat3, 1, 2) + getElm(_kQ, 2, 1)*getElm(_mat3, 2, 2);

    setElm(_kQ, 0, 2, getElm(_kQ, 0, 2) - fDot*getElm(_kQ, 0, 1));
    setElm(_kQ, 1, 2, getElm(_kQ, 1, 2) - fDot*getElm(_kQ, 1, 1));
    setElm(_kQ, 2, 2, getElm(_kQ, 2, 2) - fDot*getElm(_kQ, 2, 1));

    fInvLength = SmartVizX.Utils.invSqrt(getElm(_kQ, 0, 2)*getElm(_kQ, 0, 2) + getElm(_kQ, 1, 2)*getElm(_kQ, 1, 2) + getElm(_kQ, 2, 2)*getElm(_kQ, 2, 2));

    setElm(_kQ, 0, 2, getElm(_kQ, 0, 2) * fInvLength);
    setElm(_kQ, 1, 2, getElm(_kQ, 1, 2) * fInvLength);
    setElm(_kQ, 2, 2, getElm(_kQ, 2, 2) * fInvLength);

    // guarantee that orthogonal matrix has determinant 1 (no reflections)
    var fDet = getElm(_kQ, 0, 0)*getElm(_kQ, 1, 1)*getElm(_kQ, 2, 2) + getElm(_kQ, 0, 1)*getElm(_kQ, 1, 2)*getElm(_kQ, 2, 0) + getElm(_kQ, 0, 2)*getElm(_kQ, 1, 0)*getElm(_kQ, 2, 1) - getElm(_kQ, 0, 2)*getElm(_kQ, 1, 1)*getElm(_kQ, 2, 0) - getElm(_kQ, 0, 1)*getElm(_kQ, 1, 0)*getElm(_kQ, 2, 2) - getElm(_kQ, 0, 0)*getElm(_kQ, 1, 2)*getElm(_kQ, 2, 1);

    if ( fDet < 0.0 )
    {
        for (var iRow = 0; iRow < 3; iRow++)
            for (var iCol = 0; iCol < 3; iCol++)
                setElm(_kQ, iRow, iCol, -getElm(_kQ, iRow, iCol));
    }

    // build "right" matrix R
    var kR = new pc.Mat3;
    setElm(kR, 0, 0, getElm(_kQ, 0, 0)*getElm(_mat3, 0, 0) + getElm(_kQ, 1, 0)*getElm(_mat3, 1, 0) + getElm(_kQ, 2, 0)*getElm(_mat3, 2, 0));
    setElm(kR, 0, 1, getElm(_kQ, 0, 0)*getElm(_mat3, 0, 1) + getElm(_kQ, 1, 0)*getElm(_mat3, 1, 1) + getElm(_kQ, 2, 0)*getElm(_mat3, 2, 1));
    setElm(kR, 1, 1, getElm(_kQ, 0, 1)*getElm(_mat3, 0, 1) + getElm(_kQ, 1, 1)*getElm(_mat3, 1, 1) + getElm(_kQ, 2, 1)*getElm(_mat3, 2, 1));
    setElm(kR, 0, 2, getElm(_kQ, 0, 0)*getElm(_mat3, 0, 2) + getElm(_kQ, 1, 0)*getElm(_mat3, 1, 2) + getElm(_kQ, 2, 0)*getElm(_mat3, 2, 2));
    setElm(kR, 1, 2, getElm(_kQ, 0, 1)*getElm(_mat3, 0, 2) + getElm(_kQ, 1, 1)*getElm(_mat3, 1, 2) + getElm(_kQ, 2, 1)*getElm(_mat3, 2, 2));
    setElm(kR, 2, 2, getElm(_kQ, 0, 2)*getElm(_mat3, 0, 2) + getElm(_kQ, 1, 2)*getElm(_mat3, 1, 2) + getElm(_kQ, 2, 2)*getElm(_mat3, 2, 2));

    // the scaling component
    _kD.data[0] = getElm(kR, 0, 0);
    _kD.data[1] = getElm(kR, 1, 1);
    _kD.data[2] = getElm(kR, 2, 2);

    // the shear component
    var fInvD0 = 1.0/_kD.data[0];
    _kU.data[0] = getElm(kR, 0, 1)*fInvD0;
    _kU.data[1] = getElm(kR, 0, 2)*fInvD0;
    _kU.data[2] = getElm(kR, 1, 2)/_kD.data[1];
}

SmartVizX.Utils.angleClamp = function(_angle)   {
    return ((_angle % 360) + 360) % 360;
}

SmartVizX.Utils.getGroundPosition = function(_appInstance, _position)   {
    if (_appInstance)    {
        var pcApp = _appInstance.getPCApp();
        if (pcApp) {
            var to = pc.Vec3.UP.clone();
            var DIST_TO_CAST = 1000.0;
            to.scale(-DIST_TO_CAST);
            to.add(_position);

            var result = pcApp.systems.rigidbody.raycastFirst(_position, to);
            if (result) {
                return result.point;
            }
        }
    }

    return _position;
}

SmartVizX.Utils.hideEvetythingApartFromThis = function(_application, _exception)  {
    function hideEverything(currScene, _exception, _originalState) {
        if (currScene == null || currScene == undefined)
            return false;

        _originalState.push({scene:currScene, visible:currScene.entity._enabled});

        if (currScene == _exception) {
            currScene.entity.enabled = true;
            return true;
        }
        else {
            currScene.entity.enabled = false;
        }

        var success = false;
        var childScenes = currScene.getAllChildScenes();
        if (childScenes && childScenes.length > 0)  {
            var count = childScenes.length;
            for (var i = 0; i < count; i++)
            {
                if (hideEverything(childScenes[i], _exception, _originalState))   {
                    currScene.entity.enabled = true;
                    success = true;
                }
            }
        }

        return success;
    }

    var mainScene = _application.getProject().getMainScene();
    var _originalState = [];
    hideEverything(mainScene, _exception, _originalState);
    return _originalState;
}

SmartVizX.Utils.addQuadIndices = function(_indices, _quadClockwise, _antiClockwise) {
    if (!_antiClockwise)    {
        _indices.push(_quadClockwise[0]);   _indices.push(_quadClockwise[1]);   _indices.push(_quadClockwise[2]);
        _indices.push(_quadClockwise[0]);   _indices.push(_quadClockwise[2]);   _indices.push(_quadClockwise[3]);
    }
    else {
        _indices.push(_quadClockwise[0]);   _indices.push(_quadClockwise[2]);   _indices.push(_quadClockwise[1]);
        _indices.push(_quadClockwise[0]);   _indices.push(_quadClockwise[3]);   _indices.push(_quadClockwise[2]);
    }
}

SmartVizX.Utils.createSphereMesh = function(_pcApp, _radius, _widthSegments, _heightSegments, _faceOutside)   {

    var alphaInc = Math.PI * 2.0 / _widthSegments;
    var betaInc = Math.PI / _heightSegments;

    var uvXInc = 1.0 / _widthSegments;
    var uvYInc = 1.0 / _heightSegments;

    var vertices = [];
    var uvCoords0 = [];
    var indices = [];

    var offset = Math.PI/2.0;

    var alpha = 0.0;
    var beta = 0.0;
    for( var i = 0; i <= _heightSegments; i++)  {
        if (i == _heightSegments) {
            beta = Math.PI;
        }

        var sinBeta = Math.sin(beta);
        var cosBeta = Math.cos(beta);

        alpha = 0.0;
        for ( var j = 0; j <= _widthSegments; j++)  {
            if (j == _widthSegments)  {
                alpha = 0.0;
            }
            var sinAlpha = Math.sin(alpha - offset);
            var cosAlpha = Math.cos(alpha - offset);

            var x = _radius * sinBeta * sinAlpha;
            var y = _radius * cosBeta;
            var z = _radius * sinBeta * cosAlpha;

            vertices.push(x);   vertices.push(y);   vertices.push(z);
            uvCoords0.push(-uvXInc * j);     uvCoords0.push(-uvYInc * i);

            if (i > 0 && j > 0) {
                SmartVizX.Utils.addQuadIndices(indices, [i*(_widthSegments+1) + (j-1), (i-1)*(_widthSegments+1) + (j-1), (i-1)*(_widthSegments+1) + j, i*(_widthSegments+1) + j], _faceOutside);
            }

            alpha += alphaInc;
        }

        beta += betaInc;
    }

    var mesh = pc.createMesh(_pcApp.graphicsDevice, vertices,  {uvs: uvCoords0, indices: indices });
    var node = new pc.GraphNode();
    var basicMaterial = new pc.BasicMaterial();
    basicMaterial.color.set(1, 0, 0);
    var meshInstance = new pc.MeshInstance(node, mesh, basicMaterial);

    // Create a model to hold the cube mesh instance
    var model = new pc.Model();
    model.graph = node;
    model.meshInstances = [ meshInstance ];

    return model;
}

SmartVizX.Utils.makePath = function(_path, _fileName)  {
    var lastInd = _path.lastIndexOf('/');
    if (lastInd >= 0)
    {
        if (lastInd === _path.length - 1)    {
            return _path + _fileName;
        }
        else {
            return _path + '/' + _fileName;
        }
    }
    else {
        lastInd = _path.lastIndexOf('\\');
        if (lastInd >= 0)
        {
            if (lastInd === _path.length - 1)    {
                return _path + _fileName;
            }
            else {
                return _path + '\\' + _fileName;
            }
        }
    }
}

SmartVizX.Utils.getTransformedVerts = function(_verts, _transform)  {
    var count = _verts.length;
    var localVerts = [];
    for (var i = 0; i < count; i++) {
        var currVert = _verts[i].clone();
        if (_transform) {
            currVert = _transform.transformPoint(currVert);
        }

        localVerts.push(currVert);
    }

    return localVerts;
}

// Verts are clockwise
// Taken from //https://www.scratchapixel.com/lessons/3d-basic-rendering/ray-tracing-rendering-a-triangle/ray-triangle-intersection-geometric-solution
SmartVizX.Utils.intersectRayTriangle = function(_ray, _v0, _v1, _v2, _outIntResult)   {
    var orig = _ray.origin;
    var dir = _ray.direction;

    var v0v1 = _v1.clone();
    var v0v2 = _v2.clone();

    // compute plane's normal
    v0v1.sub(_v0);
    v0v2.sub(_v0);
    // no need to normalize
    var N = (new pc.Vec3).cross(v0v1, v0v2); // N
    var area2 = N.length();

    // Step 1: finding P

    // check if ray and plane are parallel ?
    var NdotRayDirection = N.dot(dir);
    if (Math.abs(NdotRayDirection) < SmartVizX.Utils.EPSILON) // almost 0
        return false; // they are parallel so they don't intersect !

    // compute d parameter using equation 2
    var d = N.dot(_v0);

    // compute t (equation 3)
    var t = (N.dot(orig) + d) / NdotRayDirection;
    // check if the triangle is in behind the ray
    if (t < 0) return false; // the triangle is behind

    // compute the intersection point using equation 1
    var P = dir.clone();
    P.scale(t);
    P.add(orig);

    // Step 2: inside-outside test
    var C; // vector perpendicular to triangle's plane

    // edge 0
    var edge0 = _v1.clone();
    edge0.sub(_v0);
    var vp0 = P.clone();
    vp0.sub(_v0);
    C = (new pc.Vec3).cross(edge0, vp0);
    if (N.dot(C) < 0) return false; // P is on the right side

    // edge 1
    var edge1 = _v2.clone();
    edge1.sub(_v1);
    var vp1 = P.clone();
    vp1.sub(_v1);
    C = (new pc.Vec3).cross(edge1, vp1);
    if (N.dot(C) < 0)  return false; // P is on the right side

    // edge 2
    var edge2 = _v0.clone();
    edge2.sub(_v2);
    var vp2 = P.clone();
    vp2.sub(_v2);
    C = (new pc.Vec3).cross(edge2, vp2);
    if (N.dot(C) < 0) return false; // P is on the right side;

    _outIntResult.t = t;
    _outIntResult.intPoint = P;

    return true; // this ray hits the triangle
}

// Verts are clockwise
SmartVizX.Utils.intersectRayQuad = function(_ray, _quadVerts, _transform, _outIntResult)   {
    var transVerts = SmartVizX.Utils.getTransformedVerts(_quadVerts, _transform);

    if (SmartVizX.Utils.intersectRayTriangle(_ray, transVerts[0], transVerts[1], transVerts[2], _outIntResult))    {
        return true;
    }

    if (SmartVizX.Utils.intersectRayTriangle(_ray, transVerts[0], transVerts[2], transVerts[3], _outIntResult))    {
        return true;
    }

    return false;
}

SmartVizX.Utils.isIOSDevice = function() {
    var userAgent = navigator.userAgent || navigator.vendor || window.opera;

    return /iPhone|iPad|iPod/i.test(userAgent);
}

SmartVizX.Utils.isAndroidDevice = function() {
    var userAgent = navigator.userAgent || navigator.vendor || window.opera;

    return /android/i.test(userAgent);
}
