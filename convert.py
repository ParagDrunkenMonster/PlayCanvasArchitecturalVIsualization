import os
import xml.etree.ElementTree as ET
import subprocess
import sys

argCount = len(sys.argv);
path = './'

quality = 100;

if argCount > 1:
	if os.path.isdir(sys.argv[1]):
		path = sys.argv[1];
	else:
		print "ERROR : Not valid path, saving in current directory"
		
if argCount > 2:
	quality = sys.argv[2];
	print quality

if path.endswith('/') == False:
	path = path + '/'
		
path = path.replace("\\\\", "/")
path = path.replace("\\", "/")

print path	

fullXMLPath = path + 'PannoMarkers.xml'

tree = ET.parse(fullXMLPath)
root = tree.getroot()

AllImageList = root.findall('ImagesList')
if len(AllImageList) == 0:
	AllImageList = root.findall('VideosList')
	
xmlChanged = False

for ImagesList in AllImageList:	
	for Image in ImagesList:
		if Image.tag == 'Video' or Image.tag == 'Image':
			filename = Image.attrib.get('file')
			outputFileName = filename
			if filename.endswith('.png'):
				ind = filename.rfind(".png")
				outputFileName = filename[:ind] + '.jpg';
				Image.attrib['file'] = outputFileName
				xmlChanged = True
			
			command = '\"C://ImageMagic/convert.exe ' + path + filename + ' -quality 75 ' + path + outputFileName + '\"';
			os.system(command)
			print command
			
if xmlChanged == True:
	tree.write(fullXMLPath, encoding='utf-8', xml_declaration = True)
	