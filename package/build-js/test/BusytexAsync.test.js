"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const BusytexAsync_1 = require("../src/BusytexAsync");
const fs = __importStar(require("fs"));
const axios_1 = __importDefault(require("axios"));
var MemoryStream = require('memorystream');
var assert = require('assert');
suite('BusytexAsync', function () {
    test('Compiles', async function () {
        this.timeout(1000 * 60 * 2);
        const tugOrgTexLiveConfig = {
            getTexLiveListOfFiles: () => {
                const newlineSeperatedFileList = fs.readFileSync("typescript/test/assets/TexLiveFilesTugOrg.txt");
                return Promise.resolve(newlineSeperatedFileList.toString().split("\n"));
            },
            loadTexLiveFile: async (filepath) => {
                let result = await axios_1.default.get("https://tug.org/" + filepath, { responseType: 'arraybuffer' });
                return Promise.resolve(result.data);
            },
            binFolder: "texlive/Contents/live/bin/x86_64-linux/",
            print: console.log.bind(console),
            printErr: console.error.bind(console)
        };
        let busytexAsync = new BusytexAsync_1.BusytexAsync(tugOrgTexLiveConfig);
        await busytexAsync.initialize();
        busytexAsync.addFile("test.tex", fs.readFileSync("typescript/test/assets/test.tex"));
        busytexAsync.addFile("troll.jpg", fs.readFileSync("typescript/test/assets/test.jpg"));
        await busytexAsync.run(["pdflatex", "test.tex"]);
        const result = busytexAsync.readFile("test.pdf");
        const pdfParseResult = await require('pdf-parse')(result);
        assert(pdfParseResult.numpages === 3);
        assert(pdfParseResult.text.includes("Conference Paper Title"));
    });
});
//# sourceMappingURL=BusytexAsync.test.js.map