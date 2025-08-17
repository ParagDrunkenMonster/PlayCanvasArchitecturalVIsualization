using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Diagnostics;
using System.IO;

namespace SZToSZConverter
{
    public class Converter
    {
        protected string szFileName;
        public Converter(string _szFileName)
        {
            string oldFileName = _szFileName;
            szFileName = _szFileName;
            szFileName = ReplaceExtension(szFileName, ".lzma");
            Console.WriteLine("New file name : " + szFileName + ", old file name : " + oldFileName);
            File.Delete(szFileName);
            File.Move(oldFileName, szFileName);
        }

        protected string ReplaceExtension(string fileName, string newExt)
        {
            fileName = RemoveExtension(fileName);
            fileName += newExt;
            return fileName;
        }

        protected string RemoveExtension(string fileName)
        {
            int ind = fileName.LastIndexOf(".");
            fileName = fileName.Remove(ind);
            return fileName;
        }

        public void StartConverting()
        {
            //Extract lz file
            string processArg = "-f \"" + szFileName + "\"";
            if (!StartProcess("C:/EasyLZMA/unelzma.exe", processArg))
            {
                Console.WriteLine("Some error occured while extracting sz file...");
                return;
            }

            string zipFileNameWOExt = RemoveExtension(szFileName);
            string zipFileName = zipFileNameWOExt + ".zip";
            File.Move(zipFileNameWOExt, zipFileName);
            Directory.CreateDirectory(zipFileNameWOExt);
            processArg = "e \"" + zipFileName + "\" \"" + zipFileNameWOExt + "\"";
            if (!StartProcess("C:/Program Files (x86)/WinRAR/WinRAR.exe", processArg))
            {
                Console.WriteLine("Some error occured while extracting zip file...");
                return;
            }

            DirectoryInfo d = new DirectoryInfo(zipFileNameWOExt);
            FileInfo[] files = d.GetFiles("*.*");

            bool created = false;
            int maxFilesOnce = 10;

            string fileNames = "";
            for(int i = 0; i < files.Length; i++)
            {
                fileNames += "\"" + zipFileNameWOExt + "/" + files[i].Name + "\" ";
                if ((i > 0 && i % maxFilesOnce == 0) || (i == (files.Length-1) ))
                {
                    if (!created)
                    {
                        processArg = "-w \"" + zipFileNameWOExt + ".con\" ";
                    }
                    else
                    {
                        processArg = "-a \"" + zipFileNameWOExt + ".con\" ";
                    }
                    created = true;

                    if (!StartProcess("C:/SZ/SmartVizFileContainer.exe", processArg + fileNames))
                    {
                        Console.WriteLine("Some error occured while extracting converting to container file...");
                        return;
                    }
                    fileNames = "";
                }
            }
        }

        protected static bool StartProcess(string process, string args)
        {
            Process newProcess = new Process();
            newProcess.StartInfo.FileName = process;
            newProcess.StartInfo.Arguments = args;// "/c DIR";
            newProcess.StartInfo.UseShellExecute = false;
            newProcess.StartInfo.RedirectStandardOutput = true;
            newProcess.StartInfo.RedirectStandardError = true;
            //* Set ONLY ONE handler here.
            newProcess.ErrorDataReceived += new DataReceivedEventHandler(OutputHandler);
            //* Start newProcess
            newProcess.Start();
            //* Read one element asynchronously
            newProcess.BeginErrorReadLine();
            //* Read the other one synchronously
            string output = newProcess.StandardOutput.ReadToEnd();
            Console.WriteLine(output);
            newProcess.WaitForExit();

            if (newProcess.ExitCode == 0)
            {
                return true;
            }

            return false;
        }

        protected static void OutputHandler(object sendingProcess, DataReceivedEventArgs outLine)
        {
            Console.WriteLine(outLine.Data);
        }

    }
}
