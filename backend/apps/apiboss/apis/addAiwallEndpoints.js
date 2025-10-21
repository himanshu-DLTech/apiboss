/**
 * (C) 2020 TekMonks. All rights reserved.
 *
 * Publish new Proxied API & add/overwirite the aiwall rules for that API
 */
const fsPromises = require("fs").promises();
 exports.doService = async req => {
    const jsonReq = req.data;
	if (!validateRequest(jsonReq)) {LOG.error(`Bad API publish request ${jsonReq?JSON.stringify(jsonReq):"null"}.`); return {data:CONSTANTS.FALSE_RESULT};}
    else {
        const rulesMap = require(`${APPCONSTANTS.CONF_DIR}/aiwallRules.json`);
        const url = jsonReq.apiInfo.url;
        if(rulesMap[url]) { // if not publised earlier then 
            const proxiedEnpoint = ""; // make the proxied endpoint here
            const apiregentry = ""; // make apiregentry here
            const proxiedUrl = ""; // make new proxied url here
            await APIREGISTRY.addAPI(proxiedEnpoint, apiregentry, APPCONSTANTS.APP_NAME);  // publish a proxied endpoint
            LOG.info(`New API published ${proxiedEnpoint}:${apiregentry}`);
        }  rulesMap[jsonReq.url] = jsonReq.rules; // add new rules
        await fsPromises.writeFile(`${APPCONSTANTS.CONF_DIR}/aiwallRules.json`, JSON.stringify(rulesMap, null, 2));  // add/overwrite rules in rules' Map
        return {data:{...CONSTANTS.TRUE_RESULT, proxiedUrl}};
    }
}

const validateRequest = jsonReq => jsonReq && jsonReq.apiInfo;