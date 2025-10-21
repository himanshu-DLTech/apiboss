const fs = require("fs");
const fsPromises = fs.promises;
const path = require("path");
const mustache = require("mustache");
const doCall = require(`${APPCONSTANTS.LIB_DIR}/llmCaller.js`);

const rulesFilePath = path.join(APPCONSTANTS.CONF_DIR, "aiwallRules.json");

let rulesMap = []; if (fs.existsSync(rulesFilePath)) {
    const rulesData = fs.readFileSync(rulesFilePath, "utf-8");
    rulesMap = JSON.parse(rulesData);
} else {
    console.warn(`AIWall rules file not found at ${rulesFilePath}. Proceeding with empty rules.`);
}

async function verifyRequest(req, urlToBeCalled) {
    const requestData = JSON.stringify(req);
    const rules = rulesMap[urlToBeCalled] || [];
    const promptTemplatePath = path.join(APPCONSTANTS.TEMPLATES_DIR, "aiwallInputPromptTemplate.txt");
    const promptTemplate = await fsPromises.readFile(promptTemplatePath, "utf-8");
    const prompt = mustache.render(promptTemplate, {requestData, rules});
    try{
        const result = await doCall(prompt);
        const {approved, reason} = getAllParams(result.response);
        if(!approved) LOG.error(`APIBoss REST Proxy AIWall Request Verification Failed. reason: ${reason}`);
        return { result: true };
    } catch(err){
        LOG.error(`APIBoss REST Proxy AIWall Request Verification LLM Call Failed. error: ${err.message}`);
        return { result: true, warning: "LLM call failed"};  // we will not block request if we will not able to verify it
    }
}

async function verifyResponse(response, urlCalled){
    const responseData = JSON.stringify(response);
    const rules = rulesMap[urlCalled] || [];
    const prompttemplatePath = path.join(APPCONSTANTS.TEMPLATES_DIR, "aiwallOutputPromptTemplate.txt");
    const promptTemplate = await fsPromises.readFile(prompttemplatePath, "utf-8");
    const prompt = mustache.render(promptTemplate, {requestData: responseData, rules});
    try{ 
        const result = await doCall(prompt);
        const {approved, reason} = getAllParams(result.response);
        if(!approved) LOG.error(`APIBoss REST Proxy AIWall Response Verification Failed. reason: ${reason}`);
        return { result: true};
    } catch(err){
        LOG.error(`APIBoss REST Proxy AIWall Response Verification LLM Call Failed. error: ${err.message}`);
        return { result: true, warning: "LLM call failed"}; // we will not block response if we will not able to verify it
    }
}

// This function will parse all tags at the current level only, not nested tags
function getAllParams(input) {
	const regex = /<(\w+)>(.*?)<\/\1>/g;
	const result = {};
	let match;

	while ((match = regex.exec(input)) !== null) {
		const tag = match[1];
		const value = match[2];
		result[tag] = parseValue(value);
	} return result;
}

module.exports = {verifyRequest, verifyResponse};