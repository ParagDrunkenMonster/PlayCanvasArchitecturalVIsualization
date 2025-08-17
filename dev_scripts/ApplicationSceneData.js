'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.ApplicationSceneData = {}

SmartVizX.ApplicationSceneData.SceneTypes = {
    ST_None:0,
    ST_Building:1,
    ST_Floor:2,
    ST_Roof:3,
    ST_NonSelectableFloor:4,
    ST_FloorInnerShell:5,
    ST_Apartment:6,
    ST_ApartmentSelection:7,
    ST_FurnishedInnerShell:8,
    ST_UnFurnishedInnerShell:9,
    ST_Furniture:10,
    ST_Balcony:11,
    ST_Others:12,
    ST_FloorSelection:13,
    ST_PannoTourSelection:14,
    ST_PannoTour:15,

    ST_Count:16
}

SmartVizX.ApplicationSceneData.sceneTypeNames = ["None", "Building", "Floor", "Roof", "NonSelectableFloor", "FloorInnerShell", "Apartment", "ApartmentSelection"
                                                , "FurnishedInnerShell", "UnFurnishedInnerShell", "Furniture", "Balcony", "Others", "FloorSelection", "PannoTourSelection", "PannoTour"];

SmartVizX.ApplicationSceneData.getSceneNameByID = function(_sceneType)  {
    if (_sceneType > 0 && _sceneType < SmartVizX.ApplicationSceneData.SceneTypes.ST_Count)  {
        return SmartVizX.ApplicationSceneData.sceneTypeNames[_sceneType];
    }

    return "None";
}

SmartVizX.ApplicationSceneData.getSceneIDByTypeName = function(_sceneTypeName)  {
    for(var i = 0; i < SmartVizX.ApplicationSceneData.SceneTypes.ST_Count; i++) {
        if (_sceneTypeName === SmartVizX.ApplicationSceneData.sceneTypeNames[i])
            return i;
    }

    return SmartVizX.ApplicationSceneData.sceneTypeNames.ST_None;
}
