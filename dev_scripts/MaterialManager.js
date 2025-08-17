'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

/*SmartVizX.BlendFactors = {
    "Zero" : THREE.ZeroFactor,
    "One" : THREE.OneFactor,
    "DstColor" : THREE.DstColorFactor,
    "SrcColor" : THREE.SrcColorFactor,
    "OneMinusDstColor" : THREE.OneMinusDstColorFactor,
    "SrcAlpha" : THREE.SrcAlphaFactor,
    "OneMinusSrcColor" : THREE.OneMinusSrcColorFactor,
    "DstAlpha" : THREE.DstAlphaFactor,
    "OneMinusDstAlpha" : THREE.OneMinusDstAlphaFactor,
    "SrcAlphaSaturate" : THREE.SrcAlphaSaturateFactor,
    "OneMinusSrcAlpha" : THREE.OneMinusSrcAlphaFactor
}*/

SmartVizX.MaterialTypes = {
        MeshBasic : 'MeshBasic',
        Lambert : 'Lambert',
        Phong : 'Phong',
        LightMapped : 'LightMapped'
    };

SmartVizX.MaterialManager =  function(_pcApp, _assetLoader, _textureManager)    {
    var protectedVars = {};
    var protectedFuns = {};
    SmartVizX.AssetManager.call(this, _pcApp, _assetLoader, protectedVars, protectedFuns, SmartVizX.HttpFileLoader.FileType.JSON);

    var textureManager = _textureManager;
    var materialDataWaitingForTexture = {};
    var materialDataWaitingForTextureKeyMaterial = {};
    var loadedFileCloneContainer;

    var scope = this;

    (function() {

        _assetLoader = undefined;
    })();

    scope.MaterialManager_destroyInternal = function() {
        // TODO: add destroy code here
        protectedVars = undefined;
        protectedFuns = undefined;
        scope = undefined;
    }

    protectedFuns.deSerializeAsset = function(_materialData, _bundleURL, _file)  {
        var type = _materialData['type'];
        if (type && SmartVizX.MaterialTypes[type] != undefined)   {
            var materialName = _materialData['name'];
            if (materialName && materialName != '')   {

                var materialData = {};

                var material = createMaterial(_materialData);
                if (material)   {
                    materialData.material = material;
                    materialData.waitingForTexture = [];
                    var waitingTextures = [];

                    if (_materialData['map'] && _materialData.map.file)    {
                        var fullpath = SmartVizX.Settings.RootMediaDirectory + SmartVizX.Settings.TextureDirectory + _materialData.map.file;

                        materialData.diffuseMap = loadTextureData(_materialData['map']);
                        materialData.waitingForTexture.push(fullpath);
                        if (materialDataWaitingForTexture[fullpath] == undefined)  {
                            materialDataWaitingForTexture[fullpath] = [];
                        }
                        materialDataWaitingForTexture[fullpath].push(materialData);

                        //materialData.loadingState = LoadingState.LOADING_MAP;
                        //loadTexture = function(_url, _onLoad, _onLoadFail, _userData)  {

                        textureManager.loadTexture(fullpath, onImageLoaded, onImageLoadFailed, {mapName:'diffuseMap', needBlending:true});
                        waitingTextures.push(fullpath);
                    }

                    if (_materialData['lightMap'])    {
                        var fullpath = SmartVizX.Settings.RootMediaDirectory + SmartVizX.Settings.TextureDirectory + _materialData.lightMap.file;

                        materialData.lightMap = loadTextureData(_materialData['lightMap']);
                        materialData.waitingForTexture.push(fullpath);
                        if (materialDataWaitingForTexture[fullpath] == undefined)  {
                            materialDataWaitingForTexture[fullpath] = [];
                        }
                        materialDataWaitingForTexture[fullpath].push(materialData);

                        //materialData.loadingState = LoadingState.LOADING_LIGHT_MAP;
                        material.useLighting = false;
                        textureManager.loadTexture(fullpath, onImageLoaded, onImageLoadFailed, {mapName:'lightMap', needBlending:false});
                        waitingTextures.push(fullpath);
                    }

                    if (waitingTextures.length > 0) {
                        materialDataWaitingForTextureKeyMaterial[material] = {materialData: materialData, waitingTextures: waitingTextures};
                    }

                    return material;
                }
                else {
                    return null;
                }
            }
            else {
                return null;
            }
        }
        else {
            return null;
        }

        return null;
    }

    protectedFuns.getAssetType = function(_assetName) {
        return SmartVizX.HttpFileLoader.FileType.JSON;
    }

    function createMaterial(_materialData)   {
        var mat;
        var type = SmartVizX.MaterialTypes[_materialData['type']];
        switch(type)    {
            /*case SmartVizX.MaterialTypes.MeshBasic:   {
                mat = new pc.BasicMaterial();
                if (_materialData['color']) {
                    mat.color.set(_materialData['color'].r, _materialData['color'].g, _materialData['color'].b, _materialData['color'].a);
                }
            }
            break;*/
            case SmartVizX.MaterialTypes.MeshBasic:
            case SmartVizX.MaterialTypes.LightMapped:
            case SmartVizX.MaterialTypes.Phong:
            case SmartVizX.MaterialTypes.Lambert: {
                mat = new pc.StandardMaterial();
                if (type == SmartVizX.MaterialTypes.MeshBasic)  {
                    mat.useLighting = false;
                    mat.diffuse = new pc.Color(1, 1, 1, 1);
                }
                if (_materialData['color']) {
                    mat.diffuse = new pc.Color(_materialData['color'].r, _materialData['color'].g, _materialData['color'].b, _materialData['color'].a);
                }
            }
            break;

            default:
                return undefined;
            break;
        }

        mat.name = _materialData['name'];

        if(_materialData.zWrite) {
            mat.depthWrite = _materialData.zWrite
        }

        if (_materialData['transparent'])   {
            //mat.transparent = _materialData.transparent;
            if(_materialData.alphaCutOff && mat.opacity != undefined) {
                mat.opacity  = _materialData.alphaCutOffVal;
            }

            if(_materialData.srcBlend && _materialData.destBlend) {
                //mat.blendSrc = SmartVizX.MaterialParams.BlendFactors[_materialData.srcBlend];
                mat.blendType = pc.BLEND_NORMAL;
            }

            /*if(_materialData.destBlend) {
                mat.blendDst = SmartVizX.MaterialParams.BlendFactors[_materialData.destBlend];
            }*/
        }

        return mat;
    }

    function onImageLoaded(_texture, _fileName, _userData)  {

        var foundMatData = materialDataWaitingForTexture[_fileName];
        if (foundMatData) {
            var waitingCount = foundMatData.length;
            for (var i = 0; i < waitingCount; i++)  {
                var currMatData = foundMatData[i];
                _texture.addressU = pc.ADDRESS_REPEAT;//currMatData[_userData].wrapS;
                _texture.addressV = pc.ADDRESS_REPEAT;//currMatData[_userData].wrapT;
                currMatData[_userData.mapName] = _texture;

                currMatData.material[_userData.mapName] = _texture;

                if (currMatData.material.blendType != pc.BLEND_NONE && _userData.needBlending)   {
                    currMatData.material['opacityMap'] = _texture;
                    currMatData.material.opacityMapChannel = 'a';
                }
                currMatData.material.update();
            }
            materialDataWaitingForTexture[_fileName] = undefined;
            delete materialDataWaitingForTexture[_fileName];

            /*for (var i = 0; i < foundMatData.length; i++)   {
                var loadingMaterialData = loadingMaterialsDataList[foundMatData[i].materialFileName];
                callMaterialLoadedCallback(loadingMaterialData, foundMatData[i].materialFileName);
            }*/
        }
        else {
            //console.log('Image is already set to material \'' + _fileName + '\'');
        }
    }

    function onImageLoadFailed(_error, _fileName, _userData)  {
        var foundMat = materialDataWaitingForTexture[_fileName];
        if (foundMat) {
            for (var i = 0; i < foundMat.length; i++)   {
                console.log('Failed to load ' + _userData.mapName + ' texture for material \'' + foundMat[i].materialFileName + '\'');
            }
            materialDataWaitingForTexture[_fileName] = undefined;
            delete materialDataWaitingForTexture[_fileName];

            /*for (var i = 0; i < foundMat.length; i++)   {
                var loadingMaterialData = loadingMaterialsDataList[foundMat[i].materialFileName];
                callMaterialLoadedCallback(loadingMaterialData, foundMat[i].materialFileName);
            }*/
        }
        else {
            console.log('Unknown error occured while loading material \'' + _fileName + '\'');
        }
    }

    function loadTextureData(_jsonTextureRoot)   {
        var wrapS = (_jsonTextureRoot['wrapS'] && _jsonTextureRoot['wrapS'] == 'repeat') ? pc.ADDRESS_REPEAT:pc.ADDRESS_CLAMP_TO_EDGE;
        var wrapT = (_jsonTextureRoot['wrapT'] && _jsonTextureRoot['wrapT'] == 'repeat') ? pc.ADDRESS_REPEAT:pc.ADDRESS_CLAMP_TO_EDGE;
        var repeatS = _jsonTextureRoot['repeatS'] ? _jsonTextureRoot['repeatS'] : 1;
        var repeatT = _jsonTextureRoot['repeatT'] ? _jsonTextureRoot['repeatT'] : 1;
        var textureData = {wrapS : wrapS, wrapT : wrapT, repeatS : repeatS, repeatT : repeatT};
        return textureData;
    }

    scope.AssetManager_getCloneInternal = function(_sz2OrConFileURL, _assetName)    {
        if (protectedVars.loadedFileContainer == undefined || protectedVars.loadedFileContainer == null)    {
            return undefined;
        }
        var container = protectedVars.loadedFileContainer[_sz2OrConFileURL];
        if (container == undefined || container == null) {
            return undefined;
        }

        var loadedAssetList = protectedVars.loadedFileContainer[_sz2OrConFileURL].loadedAssetList;
        if (loadedAssetList)    {
            var loadedAsset = loadedAssetList[_assetName];
            if (loadedAsset) {
                if (loadedFileCloneContainer == undefined || loadedFileCloneContainer == null)  {
                    loadedFileCloneContainer = {};
                }
                var cloneContainer = loadedFileCloneContainer[_sz2OrConFileURL];
                if (cloneContainer == undefined || cloneContainer == null)  {
                    loadedFileCloneContainer[_sz2OrConFileURL] = {};
                    cloneContainer = loadedFileCloneContainer[_sz2OrConFileURL];
                }

                if (cloneContainer[_assetName] == undefined || cloneContainer[_assetName] == null)  {
                    cloneContainer[_assetName] = {cloneIndex:0};
                }

                var newMatName = _assetName + '_clone_' + cloneContainer[_assetName].cloneIndex++;
                var newClonedMat = loadedAsset.clone();
                newClonedMat.name = newMatName;

                loadedAssetList[newMatName] = newClonedMat;

                var waitingTextureData = materialDataWaitingForTextureKeyMaterial[loadedAsset];
                if (waitingTextureData) {
                    var materialData = waitingTextureData.materialData;
                    if (materialData) {
                        var cloneMaterialData = {};
                        cloneMaterialData.material = newClonedMat;
                        cloneMaterialData.waitingForTexture = [];
                        if (materialData.diffuseMap)    {
                            cloneMaterialData.diffuseMap = materialData.diffuseMap;
                        }
                        if (materialData.lightMap)  {
                            cloneMaterialData.lightMap = materialData.lightMap;
                        }
                        var waitingCount = materialData.waitingForTexture.length;
                        for (var w = 0; w < waitingCount; w++)  {
                            var textureFile = materialData.waitingForTexture[w];
                            cloneMaterialData.waitingForTexture[w] = textureFile;
                            if (materialDataWaitingForTexture[textureFile]) {
                                materialDataWaitingForTexture[textureFile].push(cloneMaterialData);
                            }
                        }
                    }
                }

                return newClonedMat;
            }
        }

        return undefined;
    }
};

SmartVizX.MaterialManager.prototype = Object.create( SmartVizX.AssetManager.prototype );
SmartVizX.MaterialManager.prototype.constructor = SmartVizX.MaterialManager;

SmartVizX.MaterialManager.prototype.destroy = function()  {
    SmartVizX.AssetManager.prototype.destroy.call(this);
    this.MaterialManager_destroyInternal();
}

SmartVizX.AssetManager.prototype.getClone = function(_sz2OrConFileURL, _assetName) {
    return this.AssetManager_getCloneInternal(_sz2OrConFileURL, _assetName);
}
