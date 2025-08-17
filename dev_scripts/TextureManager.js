'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

SmartVizX.TextureManager = function(_pcApp)   {

    var playCanvasApp = _pcApp;
    var allTextures = {};

    var scope = this;

    (function() {
        _pcApp = undefined;
    })();

    scope.TextureManager_destroyInternal = function()   {
        for (var key in allTextures) {
            if (allTextures.hasOwnProperty(key)) {
                //TODO: Destroying texture is not working, after destroying unable to reload
                if (allTextures[key].texture)  {
                    //allTextures[key].texture.destroy();
                    delete allTextures[key].texture;
                }

                if (allTextures[key].callbacks)    {
                    delete allTextures[key].callbacks;
                }

                allTextures[key].url = undefined;
                allTextures[key].name = undefined;
            }
        }

        allTextures = undefined;
        playCanvasApp = undefined;
        scope = undefined;
    }

    scope.TextureManager_isLoadedInternal = function(_url)  {
        var currTexData = allTextures[_url];
        if (currTexData)    {
            return currTexData.loaded;
        }
        return false;
    }

    scope.TextureManager_loadTextureInternal = function(_url, _onLoad, _onLoadFail, _userData)   {
        var currTexData = allTextures[_url];
        if (currTexData)    {
            if (currTexData.loaded) {
                _onLoad(currTexData.texture, _url, _userData);
            }
            else if (currTexData.failed) {
                _onLoadFail('Failed to load texture', _url, _userData);
            }
            else{
                currTexData.callbacks.push({onLoad:_onLoad, onLoadFail:_onLoadFail, userData:_userData});
            }
            _url = undefined;
        }
        else {
            allTextures[_url] = {name:_url, url:_url, callbacks:[{onLoad:_onLoad, onLoadFail:_onLoadFail, userData:_userData}]};
            playCanvasApp.loader.load(_url, 'texture', function(err, texture)	{
                if (allTextures != undefined && allTextures != null)    {
                    currTexData = allTextures[_url];
                    var callBackCount = currTexData.callbacks.length;
                    if (err)    {
                        for (var i = 0; i < callBackCount; i++) {
                            if (currTexData.callbacks[i].onLoadFail)   {
                                currTexData.callbacks[i].onLoadFail(err, currTexData.url, currTexData.callbacks[i].userData);
                            }
                        }
                        currTexData.failed = true;
                    }
                    else {
                        //texture.mipmaps = false;
                        //texture.minFilter = pc.FILTER_LINEAR;
                        //texture.magFilter = pc.FILTER_LINEAR;
                        //texture.anisotropy = 1;//playCanvasApp.graphicsDevice.maxAnisotropy-1;
                        texture.addressU = pc.ADDRESS_REPEAT;
                        texture.addressV = pc.ADDRESS_REPEAT;
                        currTexData.texture = texture;
                        currTexData.loaded = true;
                        for (var i = 0; i < callBackCount; i++) {
                            if (currTexData.callbacks[i].onLoad)   {
                                currTexData.callbacks[i].onLoad(texture, currTexData.url, currTexData.callbacks[i].userData);
                            }
                        }
                    }

                    delete currTexData.callbacks;
                    currTexData = undefined;
                    _url = undefined;
                }
                else {
                    //Need to destroy the texture i guess
                }
            });
        }

        _onLoad = undefined;
        _onLoadFail = undefined;
        _userData = undefined;
    }
}

SmartVizX.TextureManager.prototype.destroy = function()  {
    return this.TextureManager_destroyInternal();
}

SmartVizX.TextureManager.prototype.loadTexture = function(_url, _onLoad, _onLoadFail, _userData)  {
    return this.TextureManager_loadTextureInternal(_url, _onLoad, _onLoadFail, _userData);
}

SmartVizX.TextureManager.prototype.isLoaded = function(_url)  {
    return this.TextureManager_isLoadedInternal(_url);
}
