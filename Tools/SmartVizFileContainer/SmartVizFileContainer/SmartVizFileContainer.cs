using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.IO;

namespace SmartVizFileContainer
{
    class SmartVizFileContainer
    {
        static readonly UInt32 gMagicNumber = '\0' << 24 | 'n' << 16 | 'o' << 8 | 'c';

        public static UInt32 SizeOf<T>()
        {
            return (UInt32)System.Runtime.InteropServices.Marshal.SizeOf(typeof(T));
        }

        protected class ContainerHeader
        {
            protected UInt32 m_MagicNumber;
            protected UInt32 m_Version = 1;
            protected UInt32 m_FileSize;
            protected UInt32[] m_UnusedData = new UInt32[5] { 0, 0, 0, 0, 0};

            public UInt32 MagicNumber
            {
                get { return m_MagicNumber;     }
                set { m_MagicNumber = value;    }
            }

            public UInt32 Version
            {
                get { return m_Version;     }
                set { m_Version = value;    }
            }

            public UInt32 FileSize
            {
                get { return m_FileSize;    }
                set { m_FileSize = value;   }
            }

            public UInt32 HeaderSize
            {
                get { return SizeOf<UInt32>() * 8; }
            }

            public void WriteToFile(BinaryWriter writer)
            {
                writer.Write(m_MagicNumber);
                writer.Write(m_Version);
                writer.Write(m_FileSize);

                for (int i = 0; i < 5; i++)
                {
                    writer.Write(m_UnusedData[i]);
                }
            }

            public void ReadFromFile(BinaryReader reader)
            {
                m_MagicNumber = reader.ReadUInt32();
                m_Version = reader.ReadUInt32();
                m_FileSize = reader.ReadUInt32();

                for (int i = 0; i < 5; i++)
                {
                    m_UnusedData[i] = reader.ReadUInt32();
                }
            }
        }

        protected class FileData
        {
            protected bool m_Initialized = false;

            protected UInt32 m_FileNameSize;
            protected UInt32 m_FileSize;
            protected byte[] m_FileNameData;
            protected byte[] m_FileByteData;

            public UInt32 FileNameSize
            {
                get { return m_FileNameSize; }
            }

            public byte[] FileNameData
            {
                get { return m_FileNameData; }
            }

            public string FileName
            {
                get
                {
                    string result = System.Text.Encoding.ASCII.GetString(m_FileNameData);
                    return result;
                }
            }

            public UInt32 FileSize
            {
                get { return m_FileSize; }
            }

            public byte[] FileByteData
            {
                get { return m_FileByteData; }
            }

            public FileData(string _fullFilePath)
            {
                m_Initialized = false;
                if (File.Exists(_fullFilePath))
                {
                    string fileName = Path.GetFileName(_fullFilePath);
                    m_FileNameData = Encoding.ASCII.GetBytes(fileName);
                    m_FileNameSize = (UInt32)m_FileNameData.Length;

                    m_FileByteData = File.ReadAllBytes(_fullFilePath);
                    m_FileSize = (UInt32)m_FileByteData.Length;
                    m_Initialized = true;
                }
            }
            public FileData()
            {
                m_Initialized = false;
            }

            public void WriteToFile(BinaryWriter writer)
            {
                if (m_Initialized)
                {
                    writer.Write(m_FileNameSize);
                    writer.Write(m_FileSize);
                    writer.Write(m_FileNameData);
                    writer.Write(m_FileByteData);
                }
            }

            public void ReadFromFile(BinaryReader reader)
            {
                if (!m_Initialized)
                {
                    m_FileNameSize = reader.ReadUInt32();
                    m_FileSize = reader.ReadUInt32();
                    m_FileNameData = reader.ReadBytes((int)m_FileNameSize);
                    m_FileByteData = reader.ReadBytes((int)m_FileSize);
                    m_Initialized = true;
                }
            }

            public bool Initialized()
            {
                return m_Initialized;
            }

            public UInt32 FileDataSize
            {
                get { return (SizeOf<UInt32>() * 2 + sizeof(byte) * ((UInt32)m_FileNameData.Length + (UInt32)m_FileByteData.Length)); }
            }
        }

        protected List<FileData> m_AllFileData;

        public SmartVizFileContainer()
        {
        }

        public void AddFilePath(string _fileFullPath)
        {
            if (File.Exists(_fileFullPath))
            {
                if (m_AllFileData == null)
                {
                    m_AllFileData = new List<FileData>();
                }
                m_AllFileData.Add(new FileData(_fileFullPath));
            }
            else
            {
                Log.Error("File '" + _fileFullPath + "' doesn't exist...");
            }
        }

        public void SaveToFile(string _fullFilePath)
        {
            BinaryWriter writer;

            //create the file
            try
            {
                writer = new BinaryWriter(new FileStream(_fullFilePath, FileMode.Create));
            }
            catch (IOException e)
            {
                Console.WriteLine(e.Message + "\n Cannot create file.");
                return;
            }

            ContainerHeader header = new ContainerHeader();
            header.MagicNumber = gMagicNumber;
            header.Version = 1;

            UInt32 totalSize = header.HeaderSize;

            foreach (FileData fileData in m_AllFileData)
            {
                if (fileData.Initialized())
                {
                    totalSize += fileData.FileDataSize;
                }
            }

            header.FileSize = totalSize;

            header.WriteToFile(writer);

            try
            {
                foreach (FileData fileData in m_AllFileData)
                {
                    if (fileData.Initialized())
                    {
                        fileData.WriteToFile(writer);
                    }
                }
            }
            catch (IOException e)
            {
                Log.Error(e.Message);
                return;
            }

            writer.Close();
        }

        public void LoadFromFile(string _fullFilePath)
        {
            if (File.Exists(_fullFilePath))
            {
                FileStream fs;
                BinaryReader reader;

                //create the file
                try
                {
                    fs = File.OpenRead(_fullFilePath);
                    reader = new BinaryReader(fs);
                }
                catch (IOException e)
                {
                    Console.WriteLine(e.Message);
                    return;
                }

                ContainerHeader header = new ContainerHeader();
                header.ReadFromFile(reader);

                //Log.Out("Magic No : " + header.MagicNumber + ", File Size : " + header.FileSize);

                UInt32 remainingFile = header.FileSize - header.HeaderSize;

                if (header.MagicNumber == gMagicNumber)
                {
                    m_AllFileData = new List<FileData>();
                    while (remainingFile > 0)
                    {
                        FileData data = new FileData();
                        data.ReadFromFile(reader);
                        Log.Out("File : " + data.FileName + ", Size : " + data.FileSize + ", FileDataSize : " + data.FileDataSize);
                        //Log.Out("Byte 0 : " + data.FileByteData[0] + ", Byte 1 : " + data.FileByteData[1] + ", Byte 2 : " + data.FileByteData[2]);
                        remainingFile -= data.FileDataSize;
                        m_AllFileData.Add(data);
                    }    
                }

                if (reader != null)
                { 
                    reader.Close();
                }
                if (fs != null)
                {
                    fs.Close();
                }

                if (m_AllFileData != null)
                {
                    Log.Out("No of files read : " + m_AllFileData.Count);
                }
            }
            else
            {
                Log.Error("File '" + _fullFilePath + "' doesn't exist...");
            }
        }
    }
}
