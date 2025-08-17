'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

SmartVizX.Project = function(_pcApp, _assetLoader, _meshManager, _materialManager, _onSceneLoaded) {
    var pcApp = _pcApp;
    var assetLoader = _assetLoader;
    var meshManager = _meshManager;
    var materialManager = _materialManager;
    var onSceneLoaded = _onSceneLoaded;
    var projectXMLData;
    var projectName;
    var settings;
    var meshList = {};
    var materialList = {};
    var sceneList = {};
    var mainSceneInstance = undefined;
    var mainSceneXMLNode;
    var mainSceneEntity;
    var scenesBasedOnTypeName = {};

    var scope = this;

    (function() {
        assetLoader.loadFile(SmartVizX.Settings.RootMediaDirectory + SmartVizX.Settings.MainProjectArchive, true, SmartVizX.Settings.ProjectFileName, SmartVizX.HttpFileLoader.FileType.XML, function(_data, _contURL, _filename, _usrData) {
            projectXMLData = _data;
            onProjectXMLLoaded();
        }, function(_err, _contURL, _filename, _usrData) {

        });

        _pcApp = undefined;
        _assetLoader = undefined;
    })();

    scope.Project_destroyInternal = function() {
        // TODO: add destroy code here
        assetLoader = undefined;
        projectXMLData = undefined;
        pcApp = undefined;
        scope = undefined;
    }

    scope.Project_getAllScenesByTypeNameInternal = function(_sceneTypeName)    {
        return scenesBasedOnTypeName[_sceneTypeName];
    }

    function instantiateMainScene() {

        mainSceneEntity = SmartVizX.Utils.createEntity(null, pcApp.root);

        var mainSceneScript = mainSceneEntity.addComponent("script");
        mainSceneInstance = mainSceneScript.create('SmartVizX.Scene', {
            attributes: {
                xmlScene: mainSceneXMLNode,
                meshManager: meshManager,
                materialManager: materialManager,
                project: scope
            }
        });
        mainSceneInstance.loadScene(meshList, materialList);

        if (mainSceneInstance)   {
            //if (mainSceneInstance.getSceneLoadedCalled() === false && mainSceneInstance.isSceneLoaded())   {
                onSceneLoadedInternal(mainSceneInstance);
                //mainSceneInstance.setSceneLoadedCalled(true);
            //}
            //mainSceneInstance.checkLoading();
        }
    }

    function onProjectXMLLoaded() {
        var xmlProjectNodes = projectXMLData.childNodes;
        var projectFound = false;
        if (xmlProjectNodes && xmlProjectNodes.length > 0) {
            for (var i = 0; i < xmlProjectNodes.length; i++) {
                var xmlCurrProjectNode = xmlProjectNodes[i];
                if (xmlCurrProjectNode.tagName === 'Project') {
                    loadSettings(xmlCurrProjectNode);
                    projectName = xmlCurrProjectNode.getAttribute('name');
                    loadMeshList(xmlCurrProjectNode);
                    loadMaterialList(xmlCurrProjectNode);
                    loadAllSceneData(xmlCurrProjectNode);
                    instantiateMainScene();
                    /*loadingCallbackID = setInterval(loaderUpdate, 50);*/
                }
            }
        } else {
            console.log('Project: \'Project\' node missing (' + fileURL + ')');
        }
    }

    function loadMaterialList(_xmlProjectNode) {
        var xmlMatListNodeMain = _xmlProjectNode.childNodes;
        if (xmlMatListNodeMain && xmlMatListNodeMain.length > 0) {
            for (var p = 0; p < xmlMatListNodeMain.length; p++) {
                var xmlMatListNode = xmlMatListNodeMain[p];
                if (xmlMatListNode.tagName === 'MaterialList') {
                    var xmlCurrMatNodeList = xmlMatListNode.childNodes;
                    if (xmlCurrMatNodeList) {
                        var xmlMatNodeCount = xmlCurrMatNodeList.length;
                        for (var i = 0; i < xmlMatNodeCount; i++) {
                            var xmlMatNode = xmlCurrMatNodeList[i];
                            if (xmlMatNode && xmlMatNode.tagName === 'Material') {
                                var xmlMatName = xmlMatNode.getAttribute('name');
                                var fileName = xmlMatNode.getAttribute('file');
                                var bundleName = xmlMatNode.getAttribute('container');
                                if (fileName && fileName != '') {
                                    materialList[xmlMatName] = {
                                        fileName: fileName,
                                        bundleName: bundleName
                                    };
                                } else {
                                    console.log('Project: file name missing for mesh (' + xmlMatName + ')');
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    function loadMeshList(_xmlProjectNode) {
        var xmlMeshListNodeMain = _xmlProjectNode.childNodes;
        if (xmlMeshListNodeMain && xmlMeshListNodeMain.length > 0) {
            for (var p = 0; p < xmlMeshListNodeMain.length; p++) {
                var xmlMeshListNode = xmlMeshListNodeMain[p];
                if (xmlMeshListNode.tagName === 'MeshList') {
                    var xmlCurrMeshNodeList = xmlMeshListNode.childNodes;
                    if (xmlCurrMeshNodeList) {
                        var xmlMeshNodeCount = xmlCurrMeshNodeList.length;
                        for (var i = 0; i < xmlMeshNodeCount; i++) {
                            var xmlMeshNode = xmlCurrMeshNodeList[i];
                            if (xmlMeshNode && xmlMeshNode.tagName === 'Mesh') {
                                var xmlMeshName = xmlMeshNode.getAttribute('name');
                                var fileName = xmlMeshNode.getAttribute('file');
                                var bundleName = xmlMeshNode.getAttribute('container');
                                if (fileName && fileName != '') {
                                    meshList[xmlMeshName] = {
                                        fileName: fileName,
                                        bundleName: bundleName
                                    };
                                } else {
                                    console.log('Project: file name missing for mesh (' + xmlMeshName + ')');
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    function loadAllSceneData(_xmlProjectNode) {
        var xmlSceneListNodeMain = _xmlProjectNode.childNodes;
        if (xmlSceneListNodeMain && xmlSceneListNodeMain.length > 0) {
            for (var p = 0; p < xmlSceneListNodeMain.length; p++) {
                var xmlSceneListNode = xmlSceneListNodeMain[p];
                if (xmlSceneListNode.tagName === 'AllScenes') {
                    var xmlCurrSceneNodeList = xmlSceneListNode.childNodes;
                    if (xmlCurrSceneNodeList) {
                        var xmlSceneCount = xmlCurrSceneNodeList.length;
                        for (var i = 0; i < xmlSceneCount; i++) {
                            var xmlSceneNode = xmlCurrSceneNodeList[i];
                            if (xmlSceneNode && xmlSceneNode.tagName === 'Scene') {
                                var sceneName = xmlSceneNode.getAttribute('name');
                                var container = xmlSceneNode.getAttribute('container');
                                sceneList[sceneName] = {
                                    xmlSceneNode: xmlSceneNode,
                                    loaded: false,
                                    container: container
                                };
                            }
                        }
                    }
                } else if (xmlSceneListNode.tagName === SmartVizX.Settings.MainSceneName) {
                    mainSceneXMLNode = xmlSceneListNode;
                    var sceneName = mainSceneXMLNode.getAttribute('name');
                    var container = mainSceneXMLNode.getAttribute('container');
                    sceneList[SmartVizX.Settings.MainSceneName] = {
                        xmlSceneNode: mainSceneXMLNode,
                        loaded: false,
                        container: container
                    };
                }
            }
        }
    }

    function loadSettings(_xmlData) {
        if (_xmlData == null || _xmlData == undefined) {
            return;
        }

        var childXMLNodeList = _xmlData.childNodes;
        var childNodesCount = _xmlData.childNodes.length;

        if (childXMLNodeList && childNodesCount > 0) {
            for (var i = 0; i < childNodesCount; i++) {
                var xmlCurrNode = childXMLNodeList[i];
                if (xmlCurrNode.nodeType == 1 && xmlCurrNode.tagName === 'Settings') {
                    settings = SmartVizX.Utils.loadAttributes(xmlCurrNode);
                    break;
                }
            }
        }
    }

    scope.Project_createSceneInstanceInternal = function(_xmlScene, _currRootEntity) {
        if (_xmlScene && _currRootEntity) {
            var sourceScene = _xmlScene.getAttribute('sourceScene');
            if (sourceScene)    {
                var sceneData = sceneList[sourceScene];
                var xmlSceneNode = sceneData.xmlSceneNode;

                if (xmlSceneNode) {
                    var newSceneEntity = SmartVizX.Utils.createEntity(_xmlScene, _currRootEntity);
                    var newSceneScript = newSceneEntity.addComponent("script");
                    var displayText = _xmlScene.getAttribute('displayText') ? _xmlScene.getAttribute('displayText') : null;
                    var newSceneInstance = newSceneScript.create('SmartVizX.Scene', {attributes:{xmlScene:xmlSceneNode, meshManager: meshManager, materialManager: materialManager, project: scope, onSceneLoaded:onSceneLoadedInternal, displayText:displayText}});
                    //newSceneInstance.loadScene(meshList, materialList);

                    if (scenesBasedOnTypeName[newSceneInstance.getSceneTypeName()] == undefined) {
                        scenesBasedOnTypeName[newSceneInstance.getSceneTypeName()] = [];
                    }

                    scenesBasedOnTypeName[newSceneInstance.getSceneTypeName()].push(newSceneInstance);

                    return newSceneInstance;
                }
            }
        }

        return null;
    }

    function onSceneLoadedInternal(_scn)  {
        if (mainSceneInstance === _scn)   {
            if (onSceneLoaded)
                onSceneLoaded(_scn, true);
        }
        else {
            if (onSceneLoaded)
                onSceneLoaded(_scn, false);
        }

        if (sceneList[_scn.getSceneName()])   {
            sceneList[_scn.getSceneName()].loaded = true;
        }
    }

    scope.getMainScene = function() {
        return mainSceneInstance;
    }

    scope.Project_loadAllScenesTypeInternal = function(_parentScene, _type)    {
        var allChilds = _parentScene.getAllScenesByTypeName(SmartVizX.ApplicationSceneData.getSceneNameByID(_type), true);
        if (allChilds)  {
            var count = allChilds.length;
            for (var c = 0; c < count; c++)  {
                allChilds[c].loadScene(meshList, materialList);
            }
        }
    }
};

SmartVizX.Project.prototype.destroy = function() {
    SmartVizX.AssetManager.prototype.destroy.call(this);
    this.Project_destroyInternal();
}

SmartVizX.Project.prototype.createSceneInstance = function(_xmlScene, _currRootEntity)  {
    return this.Project_createSceneInstanceInternal(_xmlScene, _currRootEntity);
}

SmartVizX.Project.prototype.getAllScenesByTypeName = function(_sceneTypeName) {
    return this.Project_getAllScenesByTypeNameInternal(_sceneTypeName);
}

SmartVizX.Project.prototype.loadAllScenesType = function(_parentScene, _type) {
    return this.Project_loadAllScenesTypeInternal(_parentScene, _type);
}
