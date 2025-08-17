using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartVizFileContainer
{
    class Program
    {
        static void Main(string[] args)
        {
            if (args.Length > 0)
            {
                if (args[0] == "-w")
                {
                    WriteToFile(args, 1);
                }
                else if (args[0] == "-r")
                {
                    ReadFromFile(args, 1);
                }
                else if (args[0] == "-a")
                {
                    AddToFile(args, 1);
                }
            }
        }

        static void WriteToFile(string[] args, int start)
        {
            if (args.Length > (start + 1))
            {
                string path = args[start];
                SmartVizFileContainer container = new SmartVizFileContainer();

                int currInd = start + 1;
                while(currInd < args.Length)
                {
                    container.AddFilePath(args[currInd++]);
                }

                container.SaveToFile(path);
            }
        }

        static void ReadFromFile(string[] args, int start)
        {
            if (args.Length > start)
            {
                string path = args[start];
                SmartVizFileContainer container = new SmartVizFileContainer();
                container.LoadFromFile(path);
            }
        }

        static void AddToFile(string[] args, int start)
        {
            if (args.Length > start)
            {
                string path = args[start];
                SmartVizFileContainer container = new SmartVizFileContainer();
                container.LoadFromFile(path);

                int currInd = start + 1;
                while (currInd < args.Length)
                {
                    container.AddFilePath(args[currInd++]);
                }

                container.SaveToFile(path);
            }
        }
    }
}
