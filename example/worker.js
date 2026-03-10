importScripts("../build-js/src/BusytexAsync.browser.js");
importScripts("../build-js/src/jszip.min.js");

const tugOrgTexLiveConfig = {
    getTexLiveListOfFiles: async () => {
        const newlineSeperatedFileList = await fetch("../typescript/test/assets/TexLiveFilesTugOrg.txt").then((result) => result.text());
        return Promise.resolve(newlineSeperatedFileList.split("\n"));
    },
    loadTexLiveFile: async (filepath) => {
        let result = await fetch("https://bnw2.goip.de:8021/TexLive/" + filepath);
        return result.arrayBuffer().then((buffer) => new Uint8Array(buffer));
    },
    binFolder: "texlive/Contents/live/bin/x86_64-linux/",
    print: (message) => postMessage({ type: "print", message: message }),
    printErr: (message) => postMessage({ type: "printErr", message: message }),
    wasmUri: "../build/wasm/busytex.wasm",
};
const busytexAsync = new BusytexAsync.BusytexAsync(tugOrgTexLiveConfig);

onmessage = async (event) => {
    console.log("recieved", event)
    if (event.data.type === "initialize") {
        console.log("recieved initialize")
        await busytexAsync.initialize();
        busytexAsync.setJSZip(JSZip);
        postMessage({ type: "initialized" });
    } else if (event.data.type === "compile") {
        busytexAsync.addFile("main.tex", event.data.tex);
        try {
            await busytexAsync.run(["pdflatex", "-interaction=nonstopmode", "main.tex"]);
        } catch (error) {
            console.log(`error: ${error}`);
            postMessage({ type: "compiled"});
        }
        
        try {
            let result = busytexAsync.readFile("main.pdf");
            let blob = new Blob([result], { type: 'application/pdf' });
            postMessage({ type: "compiled", pdf: URL.createObjectURL(blob) });
        } catch (error) {
            console.log(`error: ${error}`);
            postMessage({ type: "compiled"});
        }
        
    }

    else if (event.data.type === "addPackage") {
        console.log(`xxx addPackage file:${event.data.file}, toFSPath:${event.data.toFSPath}`);
        
        await busytexAsync.addPackage(
            {
                url: event.data.file,
                toFSPath: event.data.toFSPath
            }
        )
        
        // const listFilesRecursive = busytexAsync.listFilesRecursive(event.data.toFSPath);
        const listFilesRecursive = busytexAsync.listFilesRecursive("/TexLive/texlive/Contents/live/texmf-dist/tex/latex/emojisimple");
        console.log(`xxx listFilesRecursive: ${listFilesRecursive}`);
        // console.log(`xxx /TexLive/texlive/Contents/live/texmf-dist/emojisimple/emojisimple.sty content: ${await busytexAsync.readFileFrom('/TexLive/texlive/Contents/live/texmf-dist/emojisimple/emojisimple.sty')}`);

    } else if (event.data.type === "downloadFile") {
        const fileUrl = event.data.url;
        const dir = event.data.fsDirPath;
        const fileName = event.data.fileName;
        const toFSPath = event.data.toFSPath || (dir + "/" + fileName);

        console.log(`xxx downloadFile file:${event.data.url}, toFSPath:${toFSPath}`);
        
        await busytexAsync.writeFileFromUrl(
            fileUrl, 
            dir,
            toFSPath
        )
        console.log(`xxx listFilesRecursive: ${busytexAsync.listFilesRecursive(dir)}`);
        console.log(`xxx downloadFile ${toFSPath}, from url: ${fileUrl}, content: ${await busytexAsync.readFileFrom(toFSPath)}`);
    }

    else if (event.data.type === "listFiles") {
        const dir = event.data.dir;
        const files = await busytexAsync.listFiles(dir);
        postMessage({ type: "listFilesResult", files: files, path: dir });
    } 
    else if (event.data.type === "readTextFile") {
        const filePath = event.data.filePath;
        const content = await busytexAsync.readFileFrom(filePath, true);
        postMessage({ type: "readTextFileContent", content: content, filePath: filePath });
    }

    else if (event.data.type === "createFile") {
        const path = event.data.path;
        const content = event.data.content;
        await busytexAsync.writeFile(path, content);
        postMessage({ type: "fileCreated", path: path });
    }
    else if (event.data.type === "createFolder") {
        const path = event.data.path;
        await busytexAsync.createDirectory(path);
        postMessage({ type: "folderCreated", path: path });
    }

    else if (event.data.type === "writeFile") {
        const path = event.data.path;
        const content = event.data.content;
        await busytexAsync.writeFile(path, content);
        postMessage({ type: "fileUpdated", path: path });
    }
};
