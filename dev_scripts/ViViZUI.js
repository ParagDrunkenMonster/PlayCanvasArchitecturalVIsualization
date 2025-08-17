'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

(function() {

    SmartVizX.ViViZUI_TYPE = {
        None:0,
        MainViewStateUI:1,
        AerialViewStateUI:2,
        BuildingViewStateUI:3,
        FloorViewStateUI:4,
        ApartmentViewStateUI:5,
        WalkthroughStateUI:6,
        BalconyViewStateUI:7,
        FreeApartmentWalkStateUI:8,
        PannoTourSelectionUI:9,
        PannoTourUI:10,

        Count:11
    };

    SmartVizX.ViViZUI = function(_cont)   {
        var protectedVars = {};
        var protectedFuns = {};
        SmartVizX.EventHandler.call(this, protectedVars, protectedFuns);
        var MAX_PANNO_BUTTONS = 12;

        var buttons = {};
        var buttonsByName = {};
        var mainContainer = _cont;
        var container;
        var backgroundPanel = null;
        var panelHeightPercent = 10;
        var vivizUIStyleElement = null;
        var infoBox = null;
        var pannoButtonMargin = 5.0;
        var pannoTourBackground = null;
        var pannoTourBackgroundBlocker;
        var pannoButtonBoarder = 8;
        var pannoButtons = [];
        var pauseAtFadedToBlack = false;

        var States = {
            Disabled:0,
            Enabled:1,
            FadingToHide:2,
            FadingToShow:3
        }

        var FadeState = {
            Black:0,
            Transparent:1,
            FadeToBlack:2,
            FadeToTransparent:3
        }

        var currState = States.Disabled;
        var currUIType = SmartVizX.ViViZUI_TYPE.None;
        var prvUIType = currUIType;
        var currOpacity = 1.0;
        var fadeSpeed = 4.0;
        var maxLeft = -1;
        var buttonWidthPercent = 1;

        var compas;
        var fullScreen;
        var compasOffsetPercent = 25;//% of the width of button
        var screenFader = null;
        var loadingOverlay = null;

        var screenFadeState = FadeState.Black;
        var screenFadeSpeed = 1.0;
        var currScreenFadeOpacity = 1.0;

        var loadingIcon = null;
        var loadingSpinnerThicknessPercent = 1;
        var loadingSpinnerHeightPercent = 5;
        var loadingSpinnerCloseButton = null;

        var scope = this;

        (function(){
            /*container = document.createElement('div');
            container.name = 'ViVizUIContainer';
            container.id = 'ViVizUIContainer';
            container.style.position = 'absolute';
            container.style.left = '0%';
            container.style.width = '100%';
            container.style.top = '0%';
            container.style.height = '100%';
            container.style.backgroundColor = 'rgba(255,255,255,0.0)';
            container.style.zIndex = '2147483647';
            //container.style.pointerEvents = 'none';
            //container.style.display = 'none';
            //$(this).unbind('click'):

            mainContainer.appendChild(container);*/

            container = mainContainer;

            if (initStyleElement()) {
                computeSizePercentages();
                initBackgroundPanel();
                initButtons();
                initInfoBox();
                initCompasAndFullScreen();
                initScreenFaderAndLoadingIcon();

                currState = States.Disabled;
                screenFadeState = FadeState.Black;
                screenFadeSpeed = 1.0;
                currScreenFadeOpacity = 1.0;
            }
        })();

        function computeSizePercentages(_widthHeight) {
            var currWidth = _widthHeight && _widthHeight.width && _widthHeight.height ? _widthHeight.width : container.clientWidth;
            var currHeight = _widthHeight &&_widthHeight.width && _widthHeight.height ? _widthHeight.height : container.clientHeight;

            var panelWidth = currWidth;
            var panelHeight = currHeight * (panelHeightPercent / 100);
            buttonWidthPercent = 100 * panelHeight/panelWidth;
            compasOffsetPercent = 0.25 * buttonWidthPercent;
        }

        scope.ViViZUI_setUITypeInternal = function(_uiType)  {
            if (currUIType == _uiType)   {
                return;
            }

            prvUIType = currUIType;
            currUIType = _uiType;
            currState = States.FadingToHide;
            setUITypeEnable(prvUIType, false);
            /*scope.ViViZUI_showPannoSelectorInternal({pannoTours:[{text:'1 BHK', id: 0}, {text:'2 BHK', id: 1}, {text:'3 BHK', id: 2}, {text:'4 BHK', id: 3},
                                                            {text:'5 BHK', id: 4}, {text:'6 BHK', id: 5}, {text:'7 BHK', id: 6}, {text:'8 BHK', id: 7}]});*/
        }

        scope.ViViZUI_updateInternal = function (_dt)    {
            updateButtonFade(_dt);
            updateScreenFade(_dt);
        }

        scope.ViViZUI_showPannoSelectorInternal = function(_pannoData)  {
            if (_pannoData && _pannoData.pannoTours && _pannoData.pannoTours.length > 0)    {
                pannoTourBackground.style.visibility = 'visible';
                pannoTourBackgroundBlocker.style.visibility = 'visible';

                for (var i = 0; i < MAX_PANNO_BUTTONS + 1; i++)    {
                    pannoButtons[i].style.visibility = 'hidden';
                }

                var buttonCount = _pannoData.pannoTours.length + 1;
                var tempButtonCount = buttonCount;
                var colCount = Math.ceil(Math.sqrt(tempButtonCount));
                var rowCount = Math.floor(tempButtonCount/colCount);
                tempButtonCount--;

                while(colCount < rowCount)  {
                    colCount = Math.ceil(Math.sqrt(tempButtonCount));
                    rowCount = Math.floor(tempButtonCount/colCount);
                    tempButtonCount--;
                }

                var boarderHeightPercent = (pannoButtonBoarder/pannoTourBackground.clientHeight) * 100.0;

                rowCount = Math.ceil(buttonCount/colCount);

                var gridWidth = (100 - pannoButtonMargin * 2)/colCount;
                var gridHeight = (100 - pannoButtonMargin * 2)/rowCount;
                gridHeight = gridHeight > gridWidth ? gridWidth : gridWidth;
                var remainingBttnCount = buttonCount;
                var startBttnY = pannoButtonMargin + (100 - (pannoButtonMargin * 2 + gridHeight * rowCount)) * 0.5;
                var bttnStartInd = 0;
                while(remainingBttnCount > 0)   {
                    setPannoBttnRow(pannoButtonMargin, 100 - pannoButtonMargin, startBttnY, colCount, Math.min(remainingBttnCount, colCount), bttnStartInd, gridWidth, gridHeight, _pannoData, buttonCount - 1);
                    startBttnY += gridHeight - boarderHeightPercent;
                    remainingBttnCount -= colCount;
                    bttnStartInd += colCount;
                }
            }
        }

        function setPannoBttnRow(_startGridX, _endGridX, _startGridY, _requiredCount, _count, _bttnStartInd, _gridWidth, _gridHeight, _pannoData, _closeButtonInd)    {
            var center = (100 - pannoButtonMargin * 2)/2;
            var boarderWidthPercent = (pannoButtonBoarder/pannoTourBackground.clientWidth) * 100.0;
            var extraOffste = _requiredCount == _count ? 0.0 : ((_requiredCount-_count + 1) % 2) * boarderWidthPercent;
            var actualLeft = _startGridX + center - _gridWidth * _count * 0.5 - extraOffste;

            var currLeft = actualLeft;//_startGridX;
            for (var i = 0; i < _count; i++)    {
                pannoButtons[_bttnStartInd + i].style.left = currLeft + '%';//_startGridX + i * _gridWidth + '%';
                pannoButtons[_bttnStartInd + i].style.top = _startGridY + '%';

                pannoButtons[_bttnStartInd + i].style.width = _gridWidth + '%';
                pannoButtons[_bttnStartInd + i].style.height = _gridHeight + '%';
                pannoButtons[_bttnStartInd + i].style.visibility = 'visible';

                if (_closeButtonInd == _bttnStartInd + i)   {
                    pannoButtons[_bttnStartInd + i].childNodes[0].innerHTML = 'Close';
                    pannoButtons[_bttnStartInd + i].onclick = function()  {
                       protectedFuns.executeEventCallbacks('onClosePannoTourSelection');
                   }
                }
                else {
                    pannoButtons[_bttnStartInd + i].childNodes[0].innerHTML = _pannoData.pannoTours[_bttnStartInd + i].text;
                    (function() {
                        var id = _pannoData.pannoTours[_bttnStartInd + i].id;
                        pannoButtons[_bttnStartInd + i].onclick = function()  {
                           protectedFuns.executeEventCallbacks('onPannoTourSelected', {id: id});
                       }
                    })();
                }
                currLeft += _gridWidth - boarderWidthPercent;
            }
        }

        scope.ViViZUI_hidePannoSelectorInternal = function()    {
            pannoTourBackground.style.visibility = 'hidden';
            pannoTourBackgroundBlocker.style.visibility = 'hidden';
            for (var i = 0; i < MAX_PANNO_BUTTONS + 1; i++)    {
                pannoButtons[i].style.visibility = 'hidden';
            }
        }

        function updateButtonFade(_dt)   {
            switch(currState)   {
                case States.Disabled:   {

                }
                break;
                case States.Enabled:    {

                }
                break;
                case States.FadingToHide:   {
                    currOpacity -= fadeSpeed * _dt;
                    if (currOpacity <= 0)   {
                        currOpacity = 0.0;
                        setUITypeVisible(prvUIType, false);
                        setUITypeVisible(currUIType, true);
                        currState = States.FadingToShow;
                    }
                    else {
                        setOpacityToUIType(prvUIType, currOpacity);
                    }
                }
                break;
                case States.FadingToShow:   {
                    currOpacity += fadeSpeed * _dt;
                    if (currOpacity >= 1.0) {
                        currOpacity = 1.0;
                        setUITypeVisible(currUIType, true);
                        setUITypeEnable(currUIType, true);
                        setOpacityToUIType(currUIType, 1.0);
                        currState = States.Enabled;
                    }
                    else {
                        setOpacityToUIType(currUIType, currOpacity);
                    }
                }
                break;
            }
        }

        function initStyleElement() {

            var head = document.head || document.getElementsByTagName('head')[0];

            if (head)   {
                vivizUIStyleElement = document.createElement('style');
                vivizUIStyleElement.id = 'VivizUIStyleElement';

                var css = '#ViVizUIButtonBackground {position:absolute; width:100%; background-color:black}';// background css
                //button css;
                css += '.ViVizUIButton {position:absolute; height:100%; outline:none; border-color:black; background-color:black; background-repeat:no_repeat; background-size:100% 100%; -webkit-transition-duration:0.4s; transition-duration:0.4s}';
                //button hover
                css += '.ViVizUIButton:hover:enabled {border-color:green;}';

                //compas css;
                css += '.ViVizUICompas {position:absolute; height:100%; outline:none; border:none; background-size:100% 100%; }';

                //Compass img css
                css += '.ViVizUICompas img{border:none, outline:none}';

                var panelHeight = container.clientHeight * (loadingSpinnerThicknessPercent / 100);

                //Loading spinner
                css += '.ViVizUILoadingIcon {border:' + panelHeight + 'px solid #f3f3f3; border-top: ' + panelHeight + 'px solid #3498db; border-radius: 50%; animation: spin 2s linear infinite;}';

                css += '@keyframes spin { 0% {transform: rotate(0deg); }  100% { transform: rotate(360deg); }   }'

                //Loading spinner close button
                css += '.ViVizUILoadingIconClose {cursor: pointer; color: white; border: 2px solid #AEAEAE; border-radius: 30px; background: #605F61; font-size: 25px; font-weight: bold; display: inline-block;'
                css += 'line-height: 0px; padding: 11px 3px;}';
                //css += '.ViVizUILoadingIconClose {position:absolute; background-color: rgba(40,40,40,1.0); border: 4px solid rgba(128,128,128,1.0);';
                //css += 'border-radius:4px; color: white; padding: 15px 32px; text-align: center; vertical-align: middle; text-decoration: none; display: inline-block; font-size: 16px; margin: 4px 2px; cursor: pointer; -webkit-box-sizing: border-box; -moz-box-sizing: border-box; box-sizing: border-box; }';
                //css += '.ViVizUILoadingIconClose:hover {background-color: rgba(200,200,200,1.0);; color: rgba(0,0,0,1.0); }';

                css += '#ViVizUIPannoTourBackground {background-color: rgba(0,0,0,0.5); border-radius: 4px;}';

                css += '.ViVizUIPannoTourButton {position:absolute; background-color: rgba(40,40,40,1.0); border:' + pannoButtonBoarder + 'px solid rgba(128,128,128,1.0);';
                css += 'border-radius:4px; color: white; padding: 15px 32px; text-align: center; vertical-align: middle; text-decoration: none; display: inline-block; font-size: 20px; margin: 4px 2px; cursor: pointer; -webkit-box-sizing: border-box; -moz-box-sizing: border-box; box-sizing: border-box; }';
                css += '.ViVizUIPannoTourButton:hover {background-color: rgba(200,200,200,1.0);; color: rgba(0,0,0,1.0); }';

                /*
                .close-icon
                {
                  display:block;
                  box-sizing:border-box;
                  width:20px;
                  height:20px;
                  border-width:3px;
                  border-style: solid;
                  border-color:red;
                  border-radius:100%;
                  background: -webkit-linear-gradient(-45deg, transparent 0%, transparent 46%, white 46%,  white 56%,transparent 56%, transparent 100%), -webkit-linear-gradient(45deg, transparent 0%, transparent 46%, white 46%,  white 56%,transparent 56%, transparent 100%);
                  background-color:red;
                  box-shadow:0px 0px 5px 2px rgba(0,0,0,0.5);
                  transition: all 0.3s ease;
                }
                */

                vivizUIStyleElement.type = 'text/css';
                if (vivizUIStyleElement.styleSheet) {
                  vivizUIStyleElement.styleSheet.cssText = css;
                } else  {
                  vivizUIStyleElement.appendChild(document.createTextNode(css));
                }

                head.appendChild(vivizUIStyleElement);

                return true;
            }

            return false;
        }

        function initBackgroundPanel()   {
            if (backgroundPanel == null || backgroundPanel == undefined)    {
                backgroundPanel = document.createElement('div');
                backgroundPanel.style.zIndex = '2147483647';
                backgroundPanel.name = 'ViVizUIButtonBackground';
                backgroundPanel.id = 'ViVizUIButtonBackground';
                updateUIBackgroundPanelSize();
                container.appendChild(backgroundPanel);
            }

            if (pannoTourBackground == null || pannoTourBackground == undefined)    {
                pannoTourBackgroundBlocker = document.createElement('div');
                pannoTourBackgroundBlocker.style.zIndex = '2147483647';
                pannoTourBackgroundBlocker.name = 'ViVizUIPannoTourBackgroundBlocker';
                pannoTourBackgroundBlocker.id = 'ViVizUIPannoTourBackgroundBlocker';
                pannoTourBackgroundBlocker.style.position = 'absolute';
                pannoTourBackgroundBlocker.style.left = '0%';
                pannoTourBackgroundBlocker.style.width = '100%';
                pannoTourBackgroundBlocker.style.top = '0%';
                pannoTourBackgroundBlocker.style.height = '100%';
                pannoTourBackgroundBlocker.style.backgroundColor = 'black';
                pannoTourBackgroundBlocker.style.opacity = 0.5;

                container.appendChild(pannoTourBackgroundBlocker);

                pannoTourBackground = document.createElement('div');
                pannoTourBackground.style.zIndex = '2147483647';
                pannoTourBackground.name = 'ViVizUIPannoTourBackground';
                pannoTourBackground.id = 'ViVizUIPannoTourBackground';
                updatePannoTourBackgroundSize();
                container.appendChild(pannoTourBackground);

                for (var i = 0; i < MAX_PANNO_BUTTONS + 1; i++) {
                    pannoButtons.push(createPannoTourButton(pannoButtons.length));
                }
                pannoTourBackground.style.visibility = 'hidden';
                pannoTourBackgroundBlocker.style.visibility = 'hidden';
            }
        }

        function updateUIBackgroundPanelSize()  {
            backgroundPanel.style.left = 0 + '%';
            backgroundPanel.style.top = (100 - panelHeightPercent) + '%';
            backgroundPanel.style.height = panelHeightPercent + '%';
        }

        function createPannoTourButton(buttonIndex)    {
            //ViVizUIPannoTourButton
            var pannoButton = document.createElement('div');
            pannoButton.style.zIndex = '2147483647';
            pannoButton.type = 'button';
            pannoButton.className = 'ViVizUIPannoTourButton';
            pannoButton.name = 'ViVizUIPannoTourButton' + buttonIndex;

            pannoButton.style.left = 5 + '%';
            pannoButton.style.top = 5 + '%';

            pannoButton.style.width = 20 + '%';
            pannoButton.style.height = 20 + '%';

            pannoButton.innerHTML = "<div style='position:relative; top:50%; transform: translateY(-50%); -webkit-transform: translateY(-50%);'>This is button</div>";

            //pannoButton.childNodes[0].innerHTML = "This is child test";

            pannoButton.style.visibility = 'hidden';

            pannoTourBackground.appendChild(pannoButton);

            return pannoButton;
        }

        function updatePannoTourBackgroundSize()  {
            var percentHeight = 80.0;

            pannoTourBackground.style.position = 'absolute';
            pannoTourBackground.style.left = '20%';
            pannoTourBackground.style.width = '60%';

            //console.log(backgroundPanel.style.height);

            pannoTourBackground.style.top = (100 - panelHeightPercent - percentHeight) * 0.5 + '%';
            pannoTourBackground.style.height = percentHeight + '%';
        }

        function initInfoBox()  {
            infoBox = document.createElement('div');
            infoBox.style.zIndex = '2147483647';
            infoBox.style.position = 'absolute';
            infoBox.name = 'ViVizUIInfoBox';
            infoBox.id = 'ViVizUIInfoBox';
            infoBox.style.textAlign = 'center';
            infoBox.style.paddingTop = '1%';//don't know how center yet
            infoBox.style.top = '0%';
            infoBox.style.height = '100%';
            updateInfoBoxSize();

            //infoBox.innerHTML = 'This is a test text, remove after its completed, and this is a long text';

            backgroundPanel.appendChild(infoBox);
        }

        function updateInfoBoxSize()    {
            infoBox.style.left = maxLeft + '%';
            infoBox.style.right = (compasOffsetPercent + buttonWidthPercent) + '%';
        }

        function initButtons()   {
            if (backgroundPanel)    {
                //addButtonToView(SmartVizX.ViViZUI_TYPE.MainViewStateUI, 'Home', 'common/texture/Home.png', 'Home', 'onGoHome');
                addButtonToView(SmartVizX.ViViZUI_TYPE.MainViewStateUI, 'PreviousVantage', 'common/texture/PreviousVantage.png', 'Previous vantage point', 'onPrevious');
                addButtonToView(SmartVizX.ViViZUI_TYPE.MainViewStateUI, 'NextVantage', 'common/texture/NextVantage.png', 'Next vantage point', 'onNext');
                addButtonToView(SmartVizX.ViViZUI_TYPE.MainViewStateUI, 'AerialView', 'common/texture/AerialView.png', 'Aerial view', 'onAerialView');
                //addButtonToView(SmartVizX.ViViZUI_TYPE.MainViewStateUI, 'Sundial', 'common/texture/Sundial.png', 'Sundial', 'onSunDial');

                addButtonToView(SmartVizX.ViViZUI_TYPE.AerialViewStateUI, 'Home', 'common/texture/Home.png', 'Home', 'onGoHome');
                addButtonToView(SmartVizX.ViViZUI_TYPE.AerialViewStateUI, 'Back', 'common/texture/Back.png', 'Back to building selection view', 'onBack');

                //addButtonToView(SmartVizX.ViViZUI_TYPE.BuildingViewStateUI, 'Home', 'common/texture/Home.png', 'Home', 'onGoHome');
                addButtonToView(SmartVizX.ViViZUI_TYPE.BuildingViewStateUI, 'Back', 'common/texture/Back.png', 'Back to building selection view', 'onBack');
                //addButtonToView(SmartVizX.ViViZUI_TYPE.BuildingViewStateUI, 'TurnLeft', 'common/texture/RotateLeft.png', 'Turn left', 'onCameraTurnLeft');
                //addButtonToView(SmartVizX.ViViZUI_TYPE.BuildingViewStateUI, 'TurnRight', 'common/texture/RotateRight.png', 'Turn right', 'onCameraTurnRight');

                addButtonToView(SmartVizX.ViViZUI_TYPE.FloorViewStateUI, 'Back', 'common/texture/Back.png', 'Back to floor selection view', 'onBack');
                addButtonToView(SmartVizX.ViViZUI_TYPE.FloorViewStateUI, 'TurnLeft', 'common/texture/RotateLeft.png', 'Turn left', 'onCameraTurnLeft');
                addButtonToView(SmartVizX.ViViZUI_TYPE.FloorViewStateUI, 'TurnRight', 'common/texture/RotateRight.png', 'Turn right', 'onCameraTurnRight');

                addButtonToView(SmartVizX.ViViZUI_TYPE.ApartmentViewStateUI, 'Back', 'common/texture/Back.png', 'Back to apartment selection view', 'onBack');
                addButtonToView(SmartVizX.ViViZUI_TYPE.ApartmentViewStateUI, 'TurnLeft', 'common/texture/RotateLeft.png', 'Turn left', 'onCameraTurnLeft');
                addButtonToView(SmartVizX.ViViZUI_TYPE.ApartmentViewStateUI, 'TurnRight', 'common/texture/RotateRight.png', 'Turn right', 'onCameraTurnRight');
                addButtonToView(SmartVizX.ViViZUI_TYPE.ApartmentViewStateUI, 'ToggleFurniture', 'common/texture/ToggleFurniture.png', 'Toggle furniture', 'onToggleFurniture');
                addButtonToView(SmartVizX.ViViZUI_TYPE.ApartmentViewStateUI, 'Tour', 'common/texture/TourApartment.png', 'Tour apartment', 'onStartTour');

                addButtonToView(SmartVizX.ViViZUI_TYPE.WalkthroughStateUI, 'Back', 'common/texture/Back.png', 'Back to apartment view', 'onBack');
                //addButtonToView(SmartVizX.ViViZUI_TYPE.WalkthroughStateUI, 'BalconyView', 'common/texture/BalconyView.png', 'Go to balcony view', 'onShowBalconyView');
                addButtonToView(SmartVizX.ViViZUI_TYPE.WalkthroughStateUI, 'ToggleFurniture', 'common/texture/ToggleFurniture.png', 'Toggle furniture', 'onToggleFurniture');

                addButtonToView(SmartVizX.ViViZUI_TYPE.BalconyViewStateUI, 'Back', 'common/texture/Back.png', 'Back to tour apartment', 'onBack');
                addButtonToView(SmartVizX.ViViZUI_TYPE.BalconyViewStateUI, 'PreviousVantage', 'common/texture/PreviousVantage.png', 'Previous vantage point', 'onPrevious');
                addButtonToView(SmartVizX.ViViZUI_TYPE.BalconyViewStateUI, 'NextVantage', 'common/texture/NextVantage.png', 'Next vantage point', 'onNext');

                addButtonToView(SmartVizX.ViViZUI_TYPE.FreeApartmentWalkStateUI, 'Back', 'common/texture/Back.png', 'Back to tour apartment', 'onBack');
                //addButtonToView(SmartVizX.ViViZUI_TYPE.FreeApartmentWalkStateUI, 'BalconyView', 'common/texture/BalconyView.png', 'Go to balcony view', 'onShowBalconyView');
                addButtonToView(SmartVizX.ViViZUI_TYPE.FreeApartmentWalkStateUI, 'ToggleFurniture', 'common/texture/ToggleFurniture.png', 'Toggle furniture', 'onToggleFurniture');
                //addButtonToView(SmartVizX.ViViZUI_TYPE.FreeApartmentWalkStateUI, 'Tour', 'common/texture/TourApartment.png', 'Tour apartment', 'onStartTour');

                addButtonToView(SmartVizX.ViViZUI_TYPE.PannoTourUI, 'Back', 'common/texture/Back.png', 'Back to apartment selection view', 'onBack');
            }
        }

        function initScreenFaderAndLoadingIcon()  {
            if (backgroundPanel && screenFader == null)    {
                screenFader = document.createElement('div');
                screenFader.style.zIndex = '2147483647';
                screenFader.name = 'ViVizUIScreenFader';
                screenFader.id = 'ViVizUIScreenFader';
                screenFader.style.position = 'absolute';
                screenFader.style.left = '0%';
                screenFader.style.width = '100%';
                screenFader.style.top = '0%';
                screenFader.style.height = '100%';
                screenFader.style.backgroundColor = 'black';

                container.appendChild(screenFader);

                loadingOverlay = screenFader.cloneNode(false);
                loadingOverlay.name = 'ViVizUILoadingOverlay';
                loadingOverlay.id = 'ViVizUILoadingOverlay';

                container.appendChild(loadingOverlay);

                var panelWidth = container.clientWidth;
                var panelHeight = container.clientHeight * (loadingSpinnerHeightPercent / 100);
                var widthPercent = 100 * panelHeight/panelWidth;

                loadingIcon = document.createElement('div');
                loadingIcon.style.zIndex = '2147483647';
                loadingIcon.name = 'ViVizUILoadingIcon';
                loadingIcon.id = 'ViVizUILoadingIcon';
                loadingIcon.className = 'ViVizUILoadingIcon';
                loadingIcon.style.position = 'absolute';
                loadingIcon.style.left = (50 - widthPercent * 0.5 ) + '%';
                loadingIcon.style.width = widthPercent + '%';
                loadingIcon.style.top = (50 - loadingSpinnerHeightPercent * 0.5 ) + '%';
                loadingIcon.style.height = loadingSpinnerHeightPercent + '%';
                loadingIcon.style.visibility = 'hidden';

                container.appendChild(loadingIcon);

                loadingSpinnerCloseButton = document.createElement('div');
                loadingSpinnerCloseButton.style.zIndex = '2147483647';
                loadingSpinnerCloseButton.name = 'ViVizUILoadingIconClose';
                loadingSpinnerCloseButton.id = 'ViVizUILoadingIconClose';
                loadingSpinnerCloseButton.className = 'ViVizUILoadingIconClose';
                loadingSpinnerCloseButton.style.position = 'absolute';
                loadingSpinnerCloseButton.style.visibility = 'hidden';

                widthPercent = 100 * 25/panelWidth;

                loadingSpinnerCloseButton.style.left = (100 - widthPercent) + '%';
                loadingSpinnerCloseButton.style.top = '0%';

                loadingSpinnerCloseButton.innerHTML = 'X';

                loadingSpinnerCloseButton.onclick = onCloseLoadingSpinner;

                container.appendChild(loadingSpinnerCloseButton);
            }
        }

        function updateLoadingScreenTransform(_widthHeight) {
            var currWidth = _widthHeight && _widthHeight.width && _widthHeight.height ? _widthHeight.width : container.clientWidth;
            var currHeight = _widthHeight && _widthHeight.width && _widthHeight.height ? _widthHeight.height : container.clientHeight;

            var panelWidth = currWidth;
            var panelHeight = currHeight * (loadingSpinnerHeightPercent / 100);
            var widthPercent = 100 * panelHeight/panelWidth;

            loadingIcon.style.left = (50 - widthPercent * 0.5 ) + '%';
            loadingIcon.style.width = widthPercent + '%';
            loadingIcon.style.top = (50 - loadingSpinnerHeightPercent * 0.5 ) + '%';
            loadingIcon.style.height = loadingSpinnerHeightPercent + '%';

            widthPercent = 100 * 25/panelWidth;

            loadingSpinnerCloseButton.style.left = (100 - widthPercent) + '%';
            loadingSpinnerCloseButton.style.top = '0%';
        }

        function onCloseLoadingSpinner()    {
            scope.setLoadingVisible(false);
            protectedFuns.executeEventCallbacks('onStopLoading', null);
        }

        function addButtonToView(_uiType, _name, _imageURL, _onHoverText, _onClickEvent)  {

            if (_uiType > 0 && _uiType < SmartVizX.ViViZUI_TYPE.Count)    {
                if (buttons[_uiType] == undefined || buttons[_uiType] == null)    {
                    buttons[_uiType] = [];
                    buttonsByName[_uiType] = {};
                }

                var buttonCount = buttons[_uiType].length;

                var newButton = createButtonElement(_name, _imageURL, buttonWidthPercent, buttonCount * buttonWidthPercent);
                buttons[_uiType].push(newButton);
                (buttonsByName[_uiType])[_name] = newButton;

                if (_onHoverText)    {
                    newButton.onmouseover = function()  {
                        var hoverText = _onHoverText;
                        infoBox.innerHTML = hoverText;
                    }
                }

                if (_onClickEvent)   {
                    newButton.onclick = function()  {
                        var clickEvent = _onClickEvent;
                        protectedFuns.executeEventCallbacks(clickEvent, null);
                    }
                }

                if (maxLeft < (buttonCount + 1) * buttonWidthPercent)   {
                    maxLeft = (buttonCount + 1) * buttonWidthPercent;
                }

                backgroundPanel.appendChild(newButton);
            }
        }

        function createButtonElement(_name, _imageURL, _widthPercent, _posPercent)    {

            var element = document.createElement("input");
            element.style.zIndex = '2147483647';
            element.type = 'button'
            element.name = _name;
            element.className = 'ViVizUIButton';
            element.style.top = '0%';
            element.style.left = _posPercent + '%';
            element.style.width = _widthPercent + '%';
            element.style.backgroundImage = "url(" + _imageURL +  ")";
            element.disabled = true;
            element.style.visibility = 'hidden';
            element.style.opacity = 0;

            return element;
        }

        function updateButtonTransform()    {

            maxLeft = -1;

            for (var _uiType = SmartVizX.ViViZUI_TYPE.MainViewStateUI; _uiType < SmartVizX.ViViZUI_TYPE.Count; _uiType++)    {
                if (buttons[_uiType])   {
                    var buttonCount = buttons[_uiType].length;

                    for (var i = 0; i < buttonCount; i++)   {
                        (buttons[_uiType])[i].style.left = i * buttonWidthPercent + '%';
                        (buttons[_uiType])[i].style.width = buttonWidthPercent + '%';

                        if (maxLeft < (i + 1) * buttonWidthPercent)   {
                            maxLeft = (i + 1) * buttonWidthPercent;
                        }
                    }
                }
            }
        }

        function initCompasAndFullScreen()    {
            compas = document.createElement("img");
            compas.style.zIndex = '2147483647';
            compas.setAttribute('src', 'common/texture/Compass.png');
            compas.type = 'img';
            compas.name = 'ViVizUICompas';
            compas.className = 'ViVizUICompas';
            compas.style.top = '0%';
            //element.disabled = true;

            compas.style.visibility = 'hidden';

            backgroundPanel.appendChild(compas);

            fullScreen = document.createElement("input");
            fullScreen.style.zIndex = '2147483647';
            fullScreen.type = 'button'
            fullScreen.name = 'ViVizUIFullScreen';
            fullScreen.className = 'ViVizUIButton';
            fullScreen.style.backgroundImage = "url(common/texture/full_screen.png)";

            fullScreen.style.top = '0%';

            /*element.style.top = '0%';
            element.style.left = _posPercent + '%';
            element.style.width = _widthPercent + '%';
            element.style.backgroundImage = "url(" + _imageURL +  ")";
            element.disabled = true;
            element.style.visibility = 'hidden';
            element.style.opacity = 0;*/

            if (SmartVizX.Utils.isIOSDevice())  {
                fullScreen.disabled = true;
                fullScreen.style.visibility = 'hidden';
            }

            backgroundPanel.appendChild(fullScreen);

            fullScreen.onclick = function()  {
                protectedFuns.executeEventCallbacks('toggleFullScreen', null);
            }

            updateCompassAndFullScreenTransform();
        }

        function updateCompassAndFullScreenTransform()   {
            compas.style.right = compasOffsetPercent + '%';
            compas.style.width = buttonWidthPercent + '%';

            fullScreen.style.right = compasOffsetPercent + '%';
            fullScreen.style.width = buttonWidthPercent + '%';
        }

        scope.ViViZUI_setCompasAngleInternal = function(_angDeg) {
            compas.style.transform = 'rotate(' + _angDeg + 'deg)';
        }

        function setOpacityToUIType(_uiType, _opacity)    {
            if (_uiType > 0 && _uiType < SmartVizX.ViViZUI_TYPE.Count)    {
                var uiTypeData = buttons[_uiType];

                if (uiTypeData && uiTypeData.length > 0) {
                    var buttonCount = uiTypeData.length;

                    for (var i = 0; i < buttonCount; i++)   {
                        var currBttn = uiTypeData[i];
                        currBttn.style.opacity = _opacity;
                    }
                }
            }
        }

        function setUITypeVisible(_uiType, _visible)    {
            if (_uiType > 0 && _uiType < SmartVizX.ViViZUI_TYPE.Count)    {
                var uiTypeData = buttons[_uiType];

                if (uiTypeData && uiTypeData.length > 0) {
                    var buttonCount = uiTypeData.length;

                    for (var i = 0; i < buttonCount; i++)   {
                        var currBttn = uiTypeData[i];
                        currBttn.style.visibility = _visible?'visible':'hidden';
                    }
                }
            }
        }

        function setUITypeEnable(_uiType, _enable)    {
            if (_uiType > 0 && _uiType < SmartVizX.ViViZUI_TYPE.Count)    {
                var uiTypeData = buttons[_uiType];

                if (uiTypeData && uiTypeData.length > 0) {
                    var buttonCount = uiTypeData.length;

                    for (var i = 0; i < buttonCount; i++)   {
                        var currBttn = uiTypeData[i];
                        currBttn.disabled = !_enable;
                    }
                }
            }
        }

        function ViViZUI_destroyInternal()  {
            if (backgroundPanel)    {
                for (var i = 0; i < SmartVizX.ViViZUI_TYPE; i++)    {
                    disposeUIType(i);
                }

                buttons = {};
                buttonsByName = {};
                container = null;

                infoBox.parentNode.removeChild(infoBox);
                infoBox = null;

                backgroundPanel.parentNode.removeChild(backgroundPanel);
                backgroundPanel = null;

                screenFader.parentNode.removeChild(screenFader);
                screenFader = null;

                loadingOverlay.parentNode.removeChild(loadingOverlay);
                loadingOverlay = null;

                if (fullScreen) {
                    fullScreen.removeAttribute('onclick');
                    fullScreen.removeAttribute('onmouseover');
                    fullScreen.parentNode.removeChild(fullScreen);
                    fullScreen = undefined;
                }
            }
        }

        function disposeUIType(_uiType)  {
            if (_uiType > 0 && _uiType < SmartVizX.ViViZUI_TYPE.Count)    {
                var uiTypeData = buttons[_uiType];

                if (uiTypeData && uiTypeData.length > 0) {
                    var buttonCount = uiTypeData.length;

                    for (var i = 0; i < buttonCount; i++)   {
                        var currBttn = uiTypeData[i];
                        currBttn.removeAttribute('onclick');
                        currBttn.removeAttribute('onmouseover');
                        currBttn.parentNode.removeChild(currBttn);
                        uiTypeData[i] = null;
                    }
                }

                uiTypeData = null;
            }
        }

        scope.ViViZUI_setInfoTextInternal = function(_text)  {
            if (infoBox)    {
                infoBox.innerHTML = _text;
            }
        }

        function updateScreenFade(_dt) {
            //screenFadeState = FadeState.Black;
            //screenFadeSpeed = 1.0;
            //currScreenFadeOpacity = 1.0;

            switch(screenFadeState) {
                case FadeState.Black:   {

                }
                break;

                case FadeState.Transparent: {

                }
                break;

                case FadeState.FadeToBlack: {
                    currScreenFadeOpacity += screenFadeSpeed * _dt;
                    if (currScreenFadeOpacity >= 1.0)   {
                        currScreenFadeOpacity = 1.0;
                        screenFader.style.opacity = currScreenFadeOpacity;
                        protectedFuns.executeEventCallbacks('onFadedToBlack', null);
                        screenFadeState = FadeState.Black;
                        if (!pauseAtFadedToBlack)   {
                            screenFadeState = FadeState.FadeToTransparent;
                        }
                    }
                    else {
                        screenFader.style.opacity = currScreenFadeOpacity;
                    }
                }
                break;

                case FadeState.FadeToTransparent:   {
                    currScreenFadeOpacity -= screenFadeSpeed * _dt;
                    if (currScreenFadeOpacity <= 0.0)   {
                        currScreenFadeOpacity = 0.0;
                        screenFader.style.visibility = 'hidden';
                        screenFadeState = FadeState.Transparent;
                        protectedFuns.executeEventCallbacks('onFadedToTransparent', null);
                    }
                    else {
                        screenFader.style.opacity = currScreenFadeOpacity;
                    }
                }
                break;
            }
        }

        scope.ViViZUI_fadeToBlackInternal = function(_pauseAtFadedToBlack)  {
            if (screenFader && screenFadeState == FadeState.Transparent)   {
                screenFadeState = FadeState.FadeToBlack;
                screenFader.style.visibility = 'visible';
                pauseAtFadedToBlack = _pauseAtFadedToBlack;
            }
        }

        scope.ViViZUI_fadeToTransparentInternal = function()    {
            if (screenFader && screenFadeState == FadeState.Black)   {
                screenFadeState = FadeState.FadeToTransparent;
            }
            else {
                pauseAtFadedToBlack = false;
            }
        }

        scope.ViViZUI_setButtonEnableForUIInternal = function(_uiType, _buttonName, _enabled)   {
            if (_uiType > 0 && _uiType < SmartVizX.ViViZUI_TYPE.Count)    {
                var uiTypeData = buttonsByName[_uiType];
                if (uiTypeData[_buttonName]) {
                    uiTypeData[_buttonName].style.visibility = _enabled ? 'visible':'hidden';
                    uiTypeData[_buttonName].disabled = !_enabled;
                }
            }
        }

        scope.ViViZUI_setLoadingVisibleleInternal = function(_visible)   {
            if (_visible)    {
                loadingOverlay.style.opacity = 0.5;
                loadingOverlay.style.visibility = 'visible';
                loadingIcon.style.visibility = 'visible';
                loadingSpinnerCloseButton.style.visibility = 'hidden';
            }
            else {
                loadingOverlay.style.opacity = 0.0;
                loadingOverlay.style.visibility = 'hidden';
                loadingIcon.style.visibility = 'hidden';
                loadingSpinnerCloseButton.style.visibility = 'hidden';
            }
        }

        scope.ViViZUI_onWindowResizeInternal = function(_widthHeight)   {
            computeSizePercentages(_widthHeight);
            updateUIBackgroundPanelSize();
            updatePannoTourBackgroundSize();
            updateButtonTransform();
            updateCompassAndFullScreenTransform();
            updateInfoBoxSize();
            updateLoadingScreenTransform(_widthHeight);
        }

        scope.ViViZUI_getContainerInternal = function() {
            return container;
        }
    }

    SmartVizX.ViViZUI.prototype = Object.create( SmartVizX.EventHandler.prototype );
    SmartVizX.ViViZUI.prototype.constructor = SmartVizX.ViViZUI;

    SmartVizX.ViViZUI.prototype.setUIType = function(_uiType)  {
        this.ViViZUI_setUITypeInternal(_uiType);
    }

    SmartVizX.ViViZUI.prototype.update = function(_dt)  {
        SmartVizX.EventHandler.prototype.update(this, _dt);
        this.ViViZUI_updateInternal(_dt);
    }

    SmartVizX.ViViZUI.prototype.destroy = function() {
        SmartVizX.EventHandler.prototype.destroy(this);
        this.ViViZUI_destroyInternal();
    }

    SmartVizX.ViViZUI.prototype.setInfoText = function(_text)    {
        this.ViViZUI_setInfoTextInternal(_text);
    }

    SmartVizX.ViViZUI.prototype.fadeToBlack = function(_pauseAtFadedToBlack)    {
        this.ViViZUI_fadeToBlackInternal(_pauseAtFadedToBlack);
    }

    SmartVizX.ViViZUI.prototype.fadeToTransparent = function()    {
        this.ViViZUI_fadeToTransparentInternal();
    }

    SmartVizX.ViViZUI.prototype.setCompasAngle = function(_angDeg)    {
        this.ViViZUI_setCompasAngleInternal(_angDeg);
    }

    SmartVizX.ViViZUI.prototype.setLoadingVisible = function(_visible)    {
        this.ViViZUI_setLoadingVisibleleInternal(_visible);
    }

    SmartVizX.ViViZUI.prototype.onWindowResize = function(_widthHeight) {
        this.ViViZUI_onWindowResizeInternal(_widthHeight);
    }

    SmartVizX.ViViZUI.prototype.showPannoSelector = function(_pannoData) {
        this.ViViZUI_showPannoSelectorInternal(_pannoData);
    }

    SmartVizX.ViViZUI.prototype.hidePannoSelector = function() {
        this.ViViZUI_hidePannoSelectorInternal();
    }

    SmartVizX.ViViZUI.prototype.getContainer = function() {
        return this.ViViZUI_getContainerInternal();
    }

    /*SmartVizX.ViViZUI.prototype.setButtonEnableForUI = function(_uiType, _buttonName, enabled)    {
        this.ViViZUI_setButtonEnableForUIInternal(_uiType, _buttonName, enabled);
    }*/

})();
