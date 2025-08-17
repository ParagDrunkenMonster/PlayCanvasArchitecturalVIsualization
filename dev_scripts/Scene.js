'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

if (SmartVizX.RegisterScript === undefined)   {
    SmartVizX.RegisterScript = [];
}

SmartVizX.RegisterScript.push(function()    {
    var Script = pc.createScript('SmartVizX.Scene');
    Script.attributes.add('xmlScene', {default: null});
    Script.attributes.add('meshManager', {default: null});
    Script.attributes.add('materialManager', {default: null});
    Script.attributes.add('project', {default: null});
    Script.attributes.add('onSceneLoaded', {default: null});
    Script.attributes.add('displayText', {default: null});

    Script.extend({constructor: function()    {
        var parentScene;
        var szContainer;
        var sceneTypeName = "";
        var rootSceneNode;
        var rootEntity;
        var sceneLoadedCalled = false;
        var sceneLoaded = false;
        var currNodeMeshLoaded = -1;
        var allNodesList = [];
        var waitingForMaterial = {};
        var startedLoading = false;
        var allMeshesList = null;
        var allMaterialsList = null;
        var sceneDataXML;
        var sceneData;
        var childScenes = [];
        var childScenesBasedOnTypeName = {};

        var scope = this;

        scope.Scene_destroyInternal = function()    {
            parentScene = undefined;
        }

        scope.Scene_initializeInternal = function()    {
            rootEntity = scope.entity;

            var hasMesh = scope.xmlScene.getAttribute('meshName');
            var typeName = scope.xmlScene.getAttribute('sceneType');
            szContainer = scope.xmlScene.hasAttribute('szContainer') ? scope.xmlScene.getAttribute('szContainer') : undefined;
            if (typeName == undefined || typeName == null)  {
                sceneTypeName = "";
            }
            else {
                sceneTypeName = typeName;
            }

            rootSceneNode = addNodeToList(scope.entity, scope.xmlScene);
            rootSceneNode.setDisplayText(scope.displayText);
            //console.log('Display Text : ' + scope.displayText);
            rootSceneNode.setPhysicsEnabled(false);
            sceneLoadedCalled = false;
            sceneLoaded = false;
            currNodeMeshLoaded = -1;

            startLoadingNodeList();
        }

        scope.Scene_loadSceneInternal = function(_meshList, _materialList)  {
            if (startedLoading === false && currNodeMeshLoaded < 0 && scope.Scene_isSceneLoadedInternal () === false) {
                startedLoading = true;

                allMeshesList = _meshList;
                allMaterialsList = _materialList;
                sceneLoadedCalled = false;
                sceneLoaded = false;
                proceedToNextNode();
                //console.log('## Scene loading : ' + scope.getSceneName());

                if (scope.onSceneLoaded)    {
                    var childSceneCount = childScenes.length;
                    for (var i = 0; i < childSceneCount; i++)  {
                        //if (childScenes[i].getSceneLoadedCalled() === false && childScenes[i].isSceneLoaded())    {
                            scope.onSceneLoaded(childScenes[i]);
                            //childScenes[i].setSceneLoadedCalled(true);
                        //}
                    }

                }
            }
            else {
                //scope.setPauseLoading(false);
            }
        }

        scope.Scene_updateInternal = function(_dt)  {

        }

        scope.Scene_swapInternal = function(_dt)    {

        }

        scope.Scene_isSceneLoadedInternal = function()   {
            if (sceneLoaded === true)  {
                return true;
            }

            // TODO : For some material onloaded or onloadfailed not triggered. please check
            sceneLoaded = currNodeMeshLoaded === allNodesList.length /*&& Object.getOwnPropertyNames(waitingForMaterial).length === 0*/;
            return sceneLoaded;
        }

        scope.Scene_getSceneTypeNameInternal = function()  {
            return sceneTypeName;
        }

        function proceedToNextNode() {
            currNodeMeshLoaded++;
            startLoadingNodeMesh();
        }

        function startLoadingNodeMesh()  {
            if (allNodesList)    {
                var nodesCount = allNodesList.length;
                while (currNodeMeshLoaded < nodesCount) {
                    var currNodeData = allNodesList[currNodeMeshLoaded];
                    if (currNodeData.meshName && currNodeData.meshName != '' && allMeshesList[currNodeData.meshName] && allMeshesList[currNodeData.meshName].fileName && allMeshesList[currNodeData.meshName].fileName !== '')   {
                        var isBundle = (allMeshesList[currNodeData.meshName].bundleName)?true:false;
                        var filePath = allMeshesList[currNodeData.meshName].fileName;
                        if (isBundle == false) {
                            filePath = SmartVizX.Settings.RootMediaDirectory + allMeshesList[currNodeData.meshName].fileName;
                        }

                        var bundlePath = null;

                        if (allMeshesList[currNodeData.meshName].bundleName && allMeshesList[currNodeData.meshName].bundleName != '')    {
                            bundlePath = SmartVizX.Settings.RootMediaDirectory + allMeshesList[currNodeData.meshName].bundleName;
                        }

                        scope.meshManager.loadAsset(bundlePath, isBundle, filePath, onMeshLoaded, onMeshLoadFailed);
                        break;
                    }
                    else {
                        currNodeMeshLoaded++;
                    }
                }
            }
        }

        function onMeshLoaded(_loadedMesh, _bundleURL, _meshFile, _userData)  {
            var currNodeData = allNodesList[currNodeMeshLoaded];
            SmartVizX.Utils.setGeometryToEntity(currNodeData.entity, _loadedMesh);
            //currNodeData.entity.setCastReceiveShadow(currNodeData.castShadows, currNodeData.receiveShadows);
            currNodeData.meshLoaded = true;
            currNodeData.materialsLoaded = 0;
            if (currNodeData.materialNames) {
                for (var i = 0; i < currNodeData.materialNames.length; i++)  {
                    var matName = currNodeData.materialNames[i];
                    if (allMaterialsList[matName]) {
                        var matFName = allMaterialsList[matName].fileName;

                        if (waitingForMaterial[matFName] == undefined)  {
                            waitingForMaterial[matFName] = [];
                        }

                        if (matName && matName != '' && allMaterialsList[matName] && allMaterialsList[matName].fileName && allMaterialsList[matName].fileName !== '')   {
                            waitingForMaterial[matFName].push(currNodeData);

                            var isBundle = (allMaterialsList[matName].bundleName)?true:false;
                            var filePath = allMaterialsList[matName].fileName;
                            if (isBundle == false) {
                                filePath = SmartVizX.Settings.RootMediaDirectory + allMaterialsList[matName].fileName;
                            }

                            var bundlePath = null;

                            if (allMaterialsList[matName].bundleName && allMaterialsList[matName].bundleName != '')    {
                                bundlePath = SmartVizX.Settings.RootMediaDirectory + allMaterialsList[matName].bundleName;
                            }

                            //_sz2OrConFileURL, _isSZ2File, _assetName, _onLoaded, _onFailed, _userData
                            scope.materialManager.loadAsset(bundlePath, isBundle, filePath, onMaterialLoaded, onMaterialLoadFailed, {entityData:currNodeData, index:i});
                        }
                    }
                }
            }

            proceedToNextNode();
        }

        function onMeshLoadFailed(_error, _bundleURL, _fName, _userData)    {
            console.Log(_error);
            proceedToNextNode();
        }

        function onMaterialLoaded(_loadedMaterial, _bundleURL, _matFile, _userData) {
            var allWaitingDatas = waitingForMaterial[_matFile];
            if (allWaitingDatas)  {
                var waitingDataInd = allWaitingDatas.indexOf(_userData.entityData);
                if (waitingDataInd >= 0)   {
                    var currWaitingData = allWaitingDatas[waitingDataInd];
                    var swapCull = currWaitingData.entity.script['SmartVizX.SceneNode'].getSwapCull();
                    if (swapCull)   {
                        var newCull = swapCullSide(_loadedMaterial.cull);
                        // If cull needs to be changed then material is cloned so that it doesn't affect the original material which may be used in another Mesh.
                        if (newCull != _loadedMaterial.cull)    {
                            _loadedMaterial = scope.materialManager.getClone(_bundleURL, _matFile);//_loadedMaterial.clone();
                            _loadedMaterial.cull = newCull;
                        }

                        /*if (_loadedMaterial.name.indexOf('M_WallNutDoor')>=0)
                        {
                            //'M_WallNutDoor SM_TowerD_TypicalFloor_InnerShell_2BHK_A_InteriorProps03'
                            _loadedMaterial.cull = pc.CULLFACE_FRONTANDBACK;
                        }*/
                    }
                    currWaitingData.entity.model.model.meshInstances[_userData.index].material = _loadedMaterial;
                    currWaitingData.materialsLoaded++;

                    allWaitingDatas.splice(waitingDataInd, 1);
                }

                if (allWaitingDatas.length == 0)   {
                    waitingForMaterial[_matFile] = undefined;
                    delete waitingForMaterial[_matFile];
                }
            }
            else {
            }
        }

        function onMaterialLoadFailed(_error, _bundleURL, _fName, _userData) {
            var currNodeData = waitingForMaterial[_fName];
            console.log(_error);
            if (currNodeData)  {
                waitingForMaterial[_fName] = undefined;
                delete waitingForMaterial[_fName];
            }
        }

        function startLoadingNodeList()    {
            var childXMLNodeList = scope.xmlScene.childNodes;
            if (childXMLNodeList && childXMLNodeList.length > 0)    {
                loadNodeList(childXMLNodeList, scope.entity);
            }

            loadSceneData();
        }

        function loadNodeList(_childXMLNodeList, _currRootEntity)  {
            var sceneNodeCount = _childXMLNodeList.length;
            for (var i = 0; i < sceneNodeCount; i++) {
                var xmlCurrNode = _childXMLNodeList[i];
                if (xmlCurrNode.tagName === 'Node')  {
                    loadNode(xmlCurrNode, _currRootEntity);
                }
                else if (xmlCurrNode.tagName === 'SceneData')  {
                    sceneDataXML = xmlCurrNode;
                }
            }
        }

        function loadNode(_currXmlNode, _currRootEntity)  {
            var nodeName = _currXmlNode.getAttribute('name');
            var meshName = _currXmlNode.getAttribute('meshName');
            var sourceScene = _currXmlNode.getAttribute('sourceScene');
            var castShadows = _currXmlNode.getAttribute('castShadows') ? _currXmlNode.getAttribute('castShadows'):false;
            var receiveShadows = _currXmlNode.getAttribute('receiveShadows') ? _currXmlNode.getAttribute('receiveShadows'):false;

            //console.log("Scene Name :" + scope.entity.name + ", Mesh Name : " + meshName);

            if (sourceScene)   {
                /*var newSceneEntity = SmartVizX.Utils.createEntity(_currXmlNode, _currRootEntity);
                var newSceneScript = newSceneEntity.addComponent("script");
                var newSceneInstance = newSceneScript.create('SmartVizX.Scene', {attributes:{xmlScene:_currXmlNode, meshManager: scope.meshManager}});
                newSceneInstance.loadScene(allMeshesList, allMaterialsList);*/

                var newSceneInstance = scope.project.createSceneInstance(_currXmlNode, _currRootEntity);
                if (newSceneInstance)   {
                    childScenes.push(newSceneInstance);

                    if (childScenesBasedOnTypeName[newSceneInstance.getSceneTypeName()] == undefined)    {
                        childScenesBasedOnTypeName[newSceneInstance.getSceneTypeName()] = [];
                    }

                    childScenesBasedOnTypeName[newSceneInstance.getSceneTypeName()].push(newSceneInstance);
                }
            }
            else {
                var materialNames = [];
                // Currently only supports 5 materials per mesh
                for(var i = 0; i < SmartVizX.Settings.maxMaterialCountPerMesh; i++)   {
                    var attrib = _currXmlNode.getAttribute('material' + i);
                    if (attrib)  {
                        materialNames.push(attrib);
                    }
                }

                var newEntity = SmartVizX.Utils.createEntity(_currXmlNode, _currRootEntity);
                addNodeToList(newEntity, _currXmlNode);
                var childXMLNodeList = _currXmlNode.childNodes;
                if (childXMLNodeList)    {
                    loadNodeList(childXMLNodeList, newEntity);
                }
            }
        }

        function addNodeToList(_entity, _currXmlNode) {
            var meshName = _currXmlNode.getAttribute('meshName');
            var castShadows = _currXmlNode.getAttribute('castShadows') ? _currXmlNode.getAttribute('castShadows'):false;
            var receiveShadows = _currXmlNode.getAttribute('receiveShadows') ? _currXmlNode.getAttribute('receiveShadows'):false;
            var materialNames = [];
            var displayText = _currXmlNode.getAttribute('displayText') ? _currXmlNode.getAttribute('displayText') : null;
            //console.log('Display Text : ' + displayText);

            for(var i = 0; i < SmartVizX.Settings.maxMaterialCountPerMesh; i++)   {
                var attrib = _currXmlNode.getAttribute('material' + i);
                if (attrib)  {
                    materialNames.push(attrib);
                }
            }

            var sceneNodeScript = _entity.script;
            if (sceneNodeScript === undefined || sceneNodeScript === null)  {
                sceneNodeScript = _entity.addComponent("script");
            }
            var sceneNode = sceneNodeScript.create('SmartVizX.SceneNode', {attributes:{}});
            //var currCull = sceneNode.getCurrentCull();
            var transform = sceneNode.entity.getWorldTransform();
            var det = SmartVizX.Utils.determinant(transform);
            if (det < 0.0)  {
                sceneNode.setSwapCull(true);
            }
            else {
                sceneNode.setSwapCull(false);
            }

            sceneNode.setDisplayText(displayText);

            var node = {meshLoaded:false, meshName:meshName, materialNames:materialNames, entity:_entity, castShadows:castShadows, receiveShadows:receiveShadows};

            if (_currXmlNode != undefined && _currXmlNode != null)  {
                SmartVizX.Utils.setPhysicsToNode(sceneNode, _currXmlNode);
            }

            allNodesList.push(node);

            return sceneNode;
        }

        function loadSceneData()   {
            if (sceneDataXML)  {
                sceneData = {};
                loadSceneDataRecursive(sceneData, sceneDataXML);
            }
        }

        function loadSceneDataRecursive(_parentObject, _parentXMLObject)  {
            var childXMLNodeList = _parentXMLObject.childNodes;
            var childNodesCount = _parentXMLObject.childNodes.length;

            if (childXMLNodeList && childNodesCount > 0)    {
                for (var i = 0; i < childNodesCount; i++) {
                    var xmlCurrNode = childXMLNodeList[i];
                    if (xmlCurrNode.nodeType == 1) {
                        var nodeData = {};
                        nodeData['attributes'] = SmartVizX.Utils.loadAttributes(xmlCurrNode);
                        loadSceneDataRecursive(nodeData, xmlCurrNode);
                        if (_parentObject[xmlCurrNode.tagName] == undefined || _parentObject[xmlCurrNode.tagName] == null) {
                            _parentObject[xmlCurrNode.tagName] = nodeData;
                        }
                        else {
                            if (Array.isArray(_parentObject[xmlCurrNode.tagName]))  {
                                _parentObject[xmlCurrNode.tagName].push(nodeData);
                            }
                            else {
                                var prvData = _parentObject[xmlCurrNode.tagName];
                                _parentObject[xmlCurrNode.tagName] = [prvData, nodeData];
                            }
                        }
                    }
                }
            }
        }

        scope.Scene_getEntityByNameInternal = function(_sceneNodeName) {
            var foundCurr = scope.entity.findByPath(_sceneNodeName);
            return foundCurr;
        }

        scope.Scene_getSceneDataInternal = function()   {
            return sceneData;
        }

        scope.Scene_getAllChildScenesInternal = function()  {
            return childScenes;
        }

        scope.Scene_setPhysicsEnabledInternal = function(_enabled) {
            var count = allNodesList.length;
            for (var i = 0; i < count; i++) {
                allNodesList[i].entity.script['SmartVizX.SceneNode'].setPhysicsEnabled(_enabled);
            }
        }

        scope.Scene_getAllScenesByTypeNameInternal = function(_sceneTypeName, _recursive)    {
            var scenes = [];
            var currScenes = childScenesBasedOnTypeName[_sceneTypeName];
            if (currScenes)    {
                for (var i = 0; i < currScenes.length; i++)    {
                    scenes.push(currScenes[i]);
                    if (_recursive) {
                        var fromChild = currScenes[i].getAllScenesByTypeName(_sceneTypeName, true);
                        if (fromChild && fromChild.length > 0) {
                            scenes = scenes.concat(fromChild);
                        }
                    }
                }
            }
            else {
                for (var i = 0; i < childScenes.length; i++)    {
                    if (_recursive) {
                        var fromChild = childScenes[i].getAllScenesByTypeName(_sceneTypeName, true);
                        if (fromChild && fromChild.length > 0) {
                            scenes = scenes.concat(fromChild);
                        }
                    }
                }
            }

            return scenes;
        }

        function swapCullSide(_cullVal)    {
            if (_cullVal == pc.CULLFACE_BACK)   {
                return pc.CULLFACE_FRONT;
            }
            else if (_cullVal == pc.CULLFACE_FRONT) {
                return pc.CULLFACE_BACK;
            }

            return _cullVal;
        }

        scope.Scene_getDisplayTextInternal = function() {
            return rootSceneNode.getDisplayText();
        }

        scope.Scene_getSceneTypeInternal = function()   {
            return SmartVizX.ApplicationSceneData.getSceneIDByTypeName(sceneTypeName);
        }

        // End of constructor
    }});

    Script.prototype.initialize = function() {
        this.constructor();
        this.Scene_initializeInternal();
    }

    Script.prototype.update = function(_dt) {
        this.Scene_updateInternal(_dt);
    }

    Script.prototype.destroy = function() {
        this.Scene_destroyInternal();
    }

    Script.prototype.loadScene = function(_meshList, _materialList) {
        this.Scene_loadSceneInternal(_meshList, _materialList);
    }

    Script.prototype.isSceneLoaded = function()   {
        return this.Scene_isSceneLoadedInternal();
    }

    Script.prototype.getSceneTypeName = function()  {
        return this.Scene_getSceneTypeNameInternal();
    }

    Script.prototype.getSceneName = function()  {
        return this.entity.name;
    }

    Script.prototype.getSceneData = function()  {
        return this.Scene_getSceneDataInternal();
    }

    Script.prototype.getEntityByName = function(_sceneNodeName) {
        return this.Scene_getEntityByNameInternal(_sceneNodeName);
    }

    Script.prototype.setPhysicsEnabled = function(_enabled) {
        this.Scene_setPhysicsEnabledInternal(_enabled);
    }

    Script.prototype.getAllChildScenes = function() {
        return this.Scene_getAllChildScenesInternal();
    }

    Script.prototype.getAllScenesByTypeName = function(_sceneTypeName, _recursive)    {
        return this.Scene_getAllScenesByTypeNameInternal(_sceneTypeName, _recursive);
    }

    Script.prototype.getSceneType = function()    {
        return this.Scene_getSceneTypeInternal();
    }

    Script.prototype.getDisplayText = function() {
        return this.Scene_getDisplayTextInternal();
    }

    // swap method called for script hot-reloadig
    // inherit your script state here
    Script.prototype.swap = function(_old) {
        this.Scene_swapInternal(_old);
    }
});
