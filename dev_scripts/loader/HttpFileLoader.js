'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.HttpFileLoader = function(_fileURL, _onLoaded, _onError, _fileType, _userData)   {

    var fileURL = _fileURL;
    var currFileType = _fileType;
    var onFileLoaded = _onLoaded;
    var onLoadError = _onError;
    var userData = _userData;
    var request = undefined;
    var onErrorFun = undefined;

    var XMLHttpState = {
        REQUEST_NOT_INITIALIZED: 0,
        SERVER_CONNECTION_ESTABLISHED: 1,
        REQUEST_RECEIVED: 2,
        PROCESSING_REQUEST: 3,
        REQUEST_FINISHED_AND_RESPONSE_IS_READY: 4,
        OK: 200,
        PAGE_NOT_FOUND: 404
    };

    var scope = this;

    (function() {
        _fileURL = undefined;
        _fileType = undefined;
        _onLoaded = undefined;
        _onError = undefined;
        _userData = undefined;
    })();

    // *****************************************************************************************************
    // Public functions
    // *****************************************************************************************************
    scope.loadFile = function()   {
        if ((request == undefined || request == null ) && document.implementation && document.implementation.createDocument) {
            request = new XMLHttpRequest();
            request.onreadystatechange = function() {
                // here this is request
                if (this.readyState === XMLHttpState.REQUEST_FINISHED_AND_RESPONSE_IS_READY) {
                    if (this.status === XMLHttpState.REQUEST_NOT_INITIALIZED || this.status === XMLHttpState.OK) {
                        if (this.response) {
                            if (currFileType == SmartVizX.HttpFileLoader.FileType.XML) {
                                if (this.responseXML)    {
                                    if (onFileLoaded)   {
                                        onFileLoaded(this.responseXML, fileURL, userData);
                                    }
                                } else {
                                    if (onLoadError)    {
                                        onLoadError(fileURL, 'HttpFileLoader: Invalid XML (' + fileURL + ')', userData);
                                    }
                                }
                            } else if(currFileType == SmartVizX.HttpFileLoader.FileType.JSON) {
                                var actual_JSON = JSON.parse(this.responseText);
                                if (onFileLoaded)   {
                                    onFileLoaded(actual_JSON, fileURL, userData);
                                }
                            } else {
                                if (onFileLoaded)   {
                                    onFileLoaded(this.response, fileURL, userData);
                                }
                            }
                        } else {
                            if (onLoadError)    {
                                onLoadError(fileURL, 'HttpFileLoader: Empty or non-existing file (' + fileURL + ')', userData);
                            }
                        }
                    }
                } else if (this.readyState === XMLHttpState.PROCESSING_REQUEST) {
                    //console.log('Loading file ' + fileURL + ' in progress...');
                }
                else if (this.readyState === XMLHttpState.PAGE_NOT_FOUND)    {
                    var fileURLLocal = fileURL;
                    if (fileURLLocal && onLoadError)
                        onLoadError(fileURL, 'HttpFileLoader: Non-existing file (' + fileURLLocal + ')', userData);
                }

                if (this.status === XMLHttpState.PAGE_NOT_FOUND) {
                    var fileURLLocal = fileURL;
                    if (fileURLLocal && onLoadError)
                        onLoadError(fileURL, 'HttpFileLoader: Empty or non-existing file (' + fileURLLocal + ')', userData);
                }
            };

            onErrorFun = function(e)    {
                if (onLoadError)    {
                    onLoadError(fileURL, 'HttpFileLoader: Empty or non-existing file (' + fileURL + ')', userData);
                }
            }

            request.addEventListener("error", onErrorFun);

            request.open("GET", fileURL, true);
            if (currFileType == SmartVizX.HttpFileLoader.FileType.BINARY)  {
                request.responseType = 'arraybuffer';
            }
            else if (currFileType == SmartVizX.HttpFileLoader.FileType.XML) {
                request.overrideMimeType('text/xml');
            }
            request.send(null);
        } else {
            if (onLoadError)    {
                onLoadError(fileURL, "Don't know how to parse XML!", userData);
            }
        }
    }

    scope.destroy = function()  {
        if (request)    {
            request.onreadystatechange = undefined;
            if (onErrorFun) {
                request.removeEventListener("error", onErrorFun);
                onErrorFun = undefined;
            }
        }
        request = undefined;
        fileURL = null;
        currFileType = null;
        onFileLoaded = null;
        onLoadError = null;
        userData = null;
    }

    // *****************************************************************************************************
    // Private functions
    // *****************************************************************************************************
};

SmartVizX.HttpFileLoader.FileType = {
    BINARY : 0,
    XML : 1,
    JSON : 2,
}

SmartVizX.HttpFileLoader.getFileTypeStr = function(_fileType)   {
    switch(_fileType)   {
        case SmartVizX.HttpFileLoader.FileType.BINARY:
            return 'BINARY';
        case SmartVizX.HttpFileLoader.FileType.XML:
            return 'XML';
        case SmartVizX.HttpFileLoader.FileType.JSON:
            return 'JSON';
    }

    return 'undefined';
}

SmartVizX.HttpFileLoader.getFileTypeFromStr = function(_fileTypeStr)   {
    switch(_fileTypeStr)   {
        case 'BINARY':
            return SmartVizX.HttpFileLoader.FileType.BINARY;
        case 'XML':
            return SmartVizX.HttpFileLoader.FileType.XML;
        case 'JSON':
            return SmartVizX.HttpFileLoader.FileType.JSON;
    }

    return 'undefined';
}
