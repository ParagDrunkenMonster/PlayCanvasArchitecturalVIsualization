using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SZToSZConverter
{
    class Program
    {
        static void Main(string[] args)
        {
            for (int i = 0; i < args.Length; i++)
            {
                Converter converter = new Converter(args[i]);
                converter.StartConverting();
            }
        }
    }
}
