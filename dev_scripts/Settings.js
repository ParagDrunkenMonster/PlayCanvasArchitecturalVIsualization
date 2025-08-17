'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.Settings =  function()    {

};

SmartVizX.Settings.pcApp = null;

SmartVizX.Settings.maxColliderCountPerNode = 5;

SmartVizX.Settings.maxMaterialCountPerMesh = 20;

SmartVizX.Settings.RootMediaDirectory = './media/';
SmartVizX.Settings.PannoTourDirectory = SmartVizX.Settings.RootMediaDirectory + 'panno_tours/';
SmartVizX.Settings.CommonMediaDirectory = './common/';
SmartVizX.Settings.CommonTexturesDirectory = SmartVizX.Settings.CommonMediaDirectory + 'texture/';
SmartVizX.Settings.TextureDirectory = 'texture/'; //Relative to RootMediaDirectory
SmartVizX.Settings.MainProjectArchive = 'MainScene.sz';
SmartVizX.Settings.ProjectFileName = 'project.sproj';
SmartVizX.Settings.MainSceneName = 'MainScene';

SmartVizX.Settings.DefaultMaterial = null;
SmartVizX.Settings.SelectSceneRayData = null;

SmartVizX.Settings.initSettingsItems = function(_app)  {
    SmartVizX.Settings.pcApp = _app;
    if (SmartVizX.Settings.initDebugSettingsItems)   {
        SmartVizX.Settings.initDebugSettingsItems();
    }
}

SmartVizX.Settings.MaxWidth = 1280;
SmartVizX.Settings.MaxHeight = 720;
