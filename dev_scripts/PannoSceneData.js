'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

SmartVizX.PannoSceneData = function(_url, _onLoaded, _onLoadFailed)   {
    var httpFileLoader;
    var url = _url;
    var onLoaded = _onLoaded;
    var onLoadFailed = _onLoadFailed;

    var allImageFiles = undefined;
    var allNodes = undefined;
    var entryPoint = undefined;

    var scope = this;

    (function() {
        httpFileLoader = new SmartVizX.HttpFileLoader(url, function(_xmlData)    {
                if (loadParentNode(_xmlData))   {
                    if (onLoaded)   {
                        onLoaded();
                    }
                }
                else {
                    if (onLoadFailed)   {
                        onLoadFailed("XML data format not supported");
                    }
                }
                _xmlData = undefined;
                httpFileLoader.destroy();
                httpFileLoader = undefined;
            }, function(_err)   {
                if (onLoadFailed)   {
                    onLoadFailed(_err);
                }
                _err = undefined;
                httpFileLoader.destroy();
                httpFileLoader = undefined;
            }, SmartVizX.HttpFileLoader.FileType.XML);

        httpFileLoader.loadFile();

        _url = undefined;
        _onLoaded = undefined;
        _onLoadFailed = undefined;
    })();

    scope.PannoSceneData_destroyInternal = function()   {
        if (httpFileLoader) {
            httpFileLoader.destroy();
            httpFileLoader = undefined;
        }

        scope = undefined;
        allImageFiles = undefined;
        allNodes = undefined;
        entryPoint = undefined;
        onLoaded = undefined;
        onLoadFailed = undefined;
    }

    scope.PannoSceneData_getAllImagesInternal = function()    {
        return allImageFiles;
    }

    scope.PannoSceneData_getAllNodesInternal = function()    {
        return allNodes;
    }

    scope.PannoSceneData_getEntryPointInternal = function()  {
        return entryPoint;
    }

    function loadParentNode(_xmlData)    {
        var xmlPannoMarkers = _xmlData.childNodes;
        var projectFound = false;
        if (xmlPannoMarkers && xmlPannoMarkers.length > 0) {
            for (var i = 0; i < xmlPannoMarkers.length; i++) {
                var xmlCurrNode = xmlPannoMarkers[i];
                if (xmlCurrNode.tagName === 'PannoMarkers' || xmlCurrNode.tagName === 'VideoMarkers')  {
                    loadPannoMarkerData(xmlCurrNode);
                    projectFound = true;
                }
            }
       }

       if (!projectFound)
       {
           console.log('PannoMarkers: \'PannoMarkers\' or \'VideoMarkers\' node missing (' + url + ')');
       }

       return projectFound;
    }

    function loadPannoMarkerData(_xmlPannoMarkers)  {
        var childXMLNodeList = _xmlPannoMarkers.childNodes;
        var childNodesCount = _xmlPannoMarkers.childNodes.length;

        if (childXMLNodeList && childNodesCount > 0)    {
            for (var i = 0; i < childNodesCount; i++)    {
                var xmlCurrNode = childXMLNodeList[i];
                if (xmlCurrNode.nodeType == 1)  {
                    if (xmlCurrNode.tagName === 'ImagesList' || xmlCurrNode.tagName === 'VideosList')   {
                        allImageFiles = {};
                        loadAllImages(xmlCurrNode);
                    } else if (xmlCurrNode.tagName === 'EntryPoint')   {
                        entryPoint = undefined;
                        loadEntryPoint(xmlCurrNode);
                    } else if (xmlCurrNode.tagName === 'Scene') {
                        allNodes = {};
                        loadScene(xmlCurrNode);
                    }
                }
            }
        }
    }

    function loadAllImages(_xmlImagesParent)    {
        var childXMLNodeList = _xmlImagesParent.childNodes;
        var childNodesCount = _xmlImagesParent.childNodes.length;

        if (childXMLNodeList && childNodesCount > 0)    {
            for (var i = 0; i < childNodesCount; i++)    {
                var xmlCurrNode = childXMLNodeList[i];
                if (xmlCurrNode.nodeType == 1)  {
                    if (xmlCurrNode.tagName === 'Image' || xmlCurrNode.tagName === 'Video')   {
                        var imageName = xmlCurrNode.getAttribute('name');
                        var fileName = xmlCurrNode.getAttribute('file');
                        var typeName = xmlCurrNode.getAttribute('type');

                        // TODO : Check if name already exist in the object
                        allImageFiles[imageName] = {imageName:imageName, fileName:fileName, type:SmartVizX.PannoSceneData.getImageType(typeName)};
                    }
                }
            }
        }
    }

    function loadEntryPoint(_xmlEntryPoint) {
        entryPoint = _xmlEntryPoint.getAttribute('name');
    }

    function loadScene(_xmlSceneParent) {
        var childXMLNodeList = _xmlSceneParent.childNodes;
        var childNodesCount = _xmlSceneParent.childNodes.length;

        if (childXMLNodeList && childNodesCount > 0)    {
            for (var i = 0; i < childNodesCount; i++)    {
                var xmlCurrNode = childXMLNodeList[i];
                if (xmlCurrNode.nodeType == 1)  {
                    if (xmlCurrNode.tagName === 'Node')   {
                        var node_name = xmlCurrNode.getAttribute("name");
                        var image_name = xmlCurrNode.getAttribute("image") ? xmlCurrNode.getAttribute("image") : xmlCurrNode.getAttribute("video");
                        var image_title = xmlCurrNode.getAttribute("title");
                        var image_description = xmlCurrNode.getAttribute("description");
                        var position_str = xmlCurrNode.getAttribute("position");
                        var rotation_str = xmlCurrNode.getAttribute("rotation") ? xmlCurrNode.getAttribute("rotation") : '0 0 0';
                        var view_str = xmlCurrNode.getAttribute("view") ? xmlCurrNode.getAttribute("view"):'0';
                        var clampStart_str = xmlCurrNode.getAttribute("clampStart") ? xmlCurrNode.getAttribute("clampStart") : '0';
                        var clampEnd_str = xmlCurrNode.getAttribute("clampEnd") ? xmlCurrNode.getAttribute("clampEnd") : '0';

                        // TODO : Check if name already exist in the object, also check Vectors are appropriate size
                        allNodes[node_name] = { name:node_name,
                                                image:image_name,
                                                title:image_title,
                                                description:image_description,
                                                position:SmartVizX.Utils.parseVector(position_str),
                                                rotation:SmartVizX.Utils.parseVector(rotation_str),
                                                view:SmartVizX.Utils.parseVector(view_str),
                                                clampStart:SmartVizX.Utils.parseVector(clampStart_str),
                                                clampEnd:SmartVizX.Utils.parseVector(clampEnd_str),
                                                allMarkers:[]};
                        loadAllMarkers(xmlCurrNode, allNodes[node_name]);
                    }
                }
            }
        }
    }

    function loadAllMarkers(_xmlMarkerParent, _node)
    {
        var childXMLNodeList = _xmlMarkerParent.childNodes;
        var childNodesCount = _xmlMarkerParent.childNodes.length;

        if (childXMLNodeList && childNodesCount > 0)    {
            for (var i = 0; i < childNodesCount; i++)    {
                var xmlCurrNode = childXMLNodeList[i];
                if (xmlCurrNode.nodeType == 1)  {
                    if (xmlCurrNode.tagName === 'Marker')   {
                        var name = xmlCurrNode.getAttribute("name");
                        var markerTypeName = xmlCurrNode.getAttribute("type");
                        var position_str = xmlCurrNode.getAttribute("position");
                        var nextNode = xmlCurrNode.getAttribute("nextNode");

                        var newMarker = {};
                        newMarker.parentNode = _node;
                        newMarker.name = name;
                        newMarker.localPosition = SmartVizX.Utils.parseVector(position_str);
                        newMarker.nextNode = nextNode;

                        newMarker.markerType = SmartVizX.PannoSceneData.getMarkerType(markerTypeName);

                        _node.allMarkers.push(newMarker);

                        loadallElements(xmlCurrNode, newMarker);
                    }
                }
            }
        }
    }

    function loadallElements(_xmlElementParent, _markerInfo)    {
        var childXMLNodeList = _xmlElementParent.childNodes;
        var childNodesCount = _xmlElementParent.childNodes.length;

        if (childXMLNodeList && childNodesCount > 0)    {
            for (var i = 0; i < childNodesCount; i++)    {
                var xmlCurrNode = childXMLNodeList[i];
                if (xmlCurrNode.nodeType == 1)  {
                    if (xmlCurrNode.tagName === 'MainElement')   {
                        var prefabName = xmlCurrNode.getAttribute("prefabName");
                        if (prefabName != null && prefabName != "") {
                            _markerInfo.mainElement = {};
                            _markerInfo.mainElement.prefabName = prefabName;
                            _markerInfo.mainElement.showAnimation = xmlCurrNode.getAttribute("showAnim");
                            _markerInfo.mainElement.hideAnimation = xmlCurrNode.getAttribute("hideAnim");
                            _markerInfo.mainElement.onSelect = xmlCurrNode.getAttribute("onSelect");
                            _markerInfo.mainElement.onDeSelect = xmlCurrNode.getAttribute("onDeSelect");

                            if (_markerInfo.mainElement.elementInfos == undefined || _markerInfo.mainElement.elementInfos == null)
                                _markerInfo.mainElement.elementInfos = [];

                            loadallElementProperties(xmlCurrNode, _markerInfo.mainElement.elementInfos);
                        }
                    }
                    else if (xmlCurrNode.tagName === 'SelectedElement')   {
                        var prefabName = xmlCurrNode.getAttribute("prefabName");
                        if (prefabName != null && prefabName != "") {
                            _markerInfo.selectedElement = {};
                            _markerInfo.selectedElement.prefabName = prefabName;
                            _markerInfo.selectedElement.showAnimation = xmlCurrNode.getAttribute("showAnim");
                            _markerInfo.selectedElement.hideAnimation = xmlCurrNode.getAttribute("hideAnim");
                            _markerInfo.selectedElement.onSelect = xmlCurrNode.getAttribute("onSelect");
                            _markerInfo.selectedElement.onDeSelect = xmlCurrNode.getAttribute("onDeSelect");

                            if (_markerInfo.selectedElement.elementInfos == undefined || _markerInfo.selectedElement.elementInfos == null)
                                _markerInfo.selectedElement.elementInfos = [];

                            loadallElementProperties(xmlCurrNode, _markerInfo.selectedElement.elementInfos);
                        }
                    }
                }
            }
        }
    }

    function loadallElementProperties(_xmlPropertiesParent, _elementInfos) {
        var childXMLNodeList = _xmlPropertiesParent.childNodes;
        var childNodesCount = _xmlPropertiesParent.childNodes.length;

        if (childXMLNodeList && childNodesCount > 0)    {
            for (var i = 0; i < childNodesCount; i++)    {
                var xmlCurrNode = childXMLNodeList[i];
                if (xmlCurrNode.nodeType == 1)  {
                    if (xmlCurrNode.tagName === 'Element')   {
                        var newElement = {};

                        var name = xmlCurrNode.getAttribute("name");
                        var typeName = xmlCurrNode.getAttribute("type");
                        var value = xmlCurrNode.getAttribute("value");

                        newElement.name = name;
                        newElement.type = SmartVizX.PannoSceneData.getElementType(typeName);
                        newElement.value = value;
                        _elementInfos.push(newElement);
                    }
                }
            }
        }
    }
}

SmartVizX.PannoSceneData.prototype.destroy = function()  {
    return this.PannoSceneData_destroyInternal();
}

SmartVizX.PannoSceneData.prototype.getAllImages = function()    {
    return this.PannoSceneData_getAllImagesInternal();
}

SmartVizX.PannoSceneData.prototype.getAllNodes = function()    {
    return this.PannoSceneData_getAllNodesInternal();
}

SmartVizX.PannoSceneData.prototype.getEntryPoint = function()  {
    return this.PannoSceneData_getEntryPointInternal();
}

SmartVizX.PannoSceneData.MarkerType = {
    eMT_Connection : 0,
    eMT_Info : 1,

    eMT_Count : 2
}

SmartVizX.PannoSceneData.ElementType = {
    eET_Text : 0,
    eET_Image : 1,
    eET_RawImage : 2,

    eET_Count : 3
}

SmartVizX.PannoSceneData.ImageType = {
    eIT_Video : 0,
    eIT_Image : 1,

    eIT_Count : 2
}

SmartVizX.PannoSceneData.MarkerTypeNames = [
    "Connection",   //eMT_Connection
    "Info"          //eMT_Info
];

SmartVizX.PannoSceneData.ElementTypeNames = [
    "Text",             //eET_Text
    "Image",            //eET_Image
    "RawImage"          //eET_RawImage
];

SmartVizX.PannoSceneData.ImageTypeNames = [
    "Video",            //eIT_Video
    "Image",            //eIT_Image
];

SmartVizX.PannoSceneData.getMarkerTypeName = function(_markerType)
{
    if (_markerType >= 0 && _markerType < SmartVizX.PannoSceneData.MarkerType.eMT_Count)
    {
        return SmartVizX.PannoSceneData.MarkerTypeNames[markerType];
    }
    return "";
}

SmartVizX.PannoSceneData.getMarkerType = function(_markerTypeName)
{
    for (var i = 0; i < SmartVizX.PannoSceneData.MarkerType.eMT_Count; i++)
    {
        if (_markerTypeName === SmartVizX.PannoSceneData.MarkerTypeNames[i])
            return i;
    }

    return SmartVizX.PannoSceneData.MarkerType.eMT_Count;
}

SmartVizX.PannoSceneData.getElementTypeName = function(_elementType)
{
    if (_elementType >= 0 && _elementType < SmartVizX.PannoSceneData.ElementType.eET_Count)
    {
        return SmartVizX.PannoSceneData.ElementTypeNames[_elementType];
    }
    return "";
}

SmartVizX.PannoSceneData.getElementType = function(_elementTypeName)
{
    for (var i = 0; i < SmartVizX.PannoSceneData.ElementType.eET_Count; i++)
    {
        if (_elementTypeName === SmartVizX.PannoSceneData.ElementTypeNames[i])
            return i;
    }

    return SmartVizX.PannoSceneData.ElementType.eET_Count;
}

SmartVizX.PannoSceneData.getImageTypeName = function(_type)
{
    if (_type >= 0 && _type < SmartVizX.PannoSceneData.ImageType.eIT_Count)
    {
        return SmartVizX.PannoSceneData.ImageTypeNames[_type];
    }

    return "";
}

SmartVizX.PannoSceneData.getImageType = function(_typeName)
{
    for (var i = 0; i < SmartVizX.PannoSceneData.ImageType.eIT_Count; i++)
    {
        if (_typeName === SmartVizX.PannoSceneData.ImageTypeNames[i])
            return i;
    }

    return SmartVizX.PannoSceneData.ImageType.eIT_Image;
}
