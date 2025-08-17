'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.ScriptLoader =  function(_bundleToLoad, _container, _fullScreenButton)    {
    var uint8Data;
    var container = _container;
    var fullScreenButton = _fullScreenButton;
    var onLoadedTimeout;
    var app;

    var scope = this;

    (function() {
        var httpFileLoader = new SmartVizX.HttpFileLoader(_bundleToLoad, function(data)   {
            uint8Data = new Uint8Array(data);
            if (uint8Data)  {
                try {
                    LZMA.decompress(uint8Data, function(_res)   {
                        if (_res)   {
                            executeJavascriptString(_res);
                        }
                        else {
                            console.error('Unable to load script...');
                        }
                        _res = undefined;
                    }, function()   {
                        // progress..
                    }, function()   {
                        console.error('Unable to load script...');
                    });
                }
                catch(err)	{
                    console.error('Unable to load script...');
                }
            }

        }, function(err)   {
            console.error(err);
        }, SmartVizX.HttpFileLoader.FileType.BINARY);

        httpFileLoader.loadFile();

        _container = undefined;
        _fullScreenButton = undefined;
    })();

    scope.ScriptLoader_destroyInternal = function() {
        if (app)    {
            app.destroy();
            app = undefined;
        }
        uint8Data = undefined;
        container = undefined;
        fullScreenButton = undefined;

        if (onLoadedTimeout)    {
            clearTimeout(onLoadedTimeout);
        }
        onLoadedTimeout = undefined;

        scope = undefined;
    }

    function executeJavascriptString(str)   {
       setTimeout(str, 1);
       onLoadedTimeout = setTimeout(function()  {
           initApplication();
       }, 5);
   }

   function initApplication()   {
       ViViZMain(container, fullScreenButton);
       if (onLoadedTimeout)    {
           clearTimeout(onLoadedTimeout);
       }
       onLoadedTimeout = undefined;
   }

   scope.ScriptLoader_getAppInternal = function() {
       return app;
   }
};

SmartVizX.ScriptLoader.prototype.getApp = function()  {
    return this.ScriptLoader_getAppInternal();
}

SmartVizX.ScriptLoader.prototype.destroy = function()  {
    return this.ScriptLoader_destroyInternal();
}

ScriptLoaderMain = function(_container, _fullScreenButton)   {
    var loader = new SmartVizX.ScriptLoader('scripts/ViViz.js', _container, _fullScreenButton);
}
