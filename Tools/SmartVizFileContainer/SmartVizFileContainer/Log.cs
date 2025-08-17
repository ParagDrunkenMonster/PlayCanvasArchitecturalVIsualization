using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartVizFileContainer
{
    public static class Log
    {
        public static void Out(string _log)
        {
            Console.WriteLine(_log);
        }

        public static void Error(string _log)
        {
            Console.ForegroundColor = ConsoleColor.Red;
            Console.WriteLine(_log);
            Console.ResetColor();
        }

        public static void Warning(string _log)
        {
            Console.ForegroundColor = ConsoleColor.Green;
            Console.WriteLine(_log);
            Console.ResetColor();
        }
    }
}
