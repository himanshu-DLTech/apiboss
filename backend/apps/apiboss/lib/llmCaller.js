const axios = require('axios');
const rest = require(`${CONSTANTS.LIBDIR}/rest.js`);
const llmConf = require(`${APPCONSTANTS.CONF_DIR}/llm.json`);

async function doCall(prompt) {
    let {protocol, systemPrompt, host, port, path, model, method, headers, additionalParams} = llmConf;
    const url = `${protocol}://${host}:${port}${path}`;
    const reqObj = { model, messages: [
            {role: "system", content: systemPrompt},
            {role: "user", content: prompt}
        ], ...additionalParams};
    // ************* using nativ rest method **************
    // protocol = protocol.toLowerCase(); method = method.toLowerCase();
    // if (protocol == "https") method += "Https";
    // const result = await rest[method](host, port, path, headers, reqObj);
    // return result;

    // *************** using fetch **********************
    // let result = await fetch(url, {method, headers, body: JSON.stringify(reqObj)});
    // result = await result.json();
    // return result;

    // ************ using axios ***************************
    const response = await axios.post(url, reqObj, { headers });
    const llmResponse = response.data.choices[0].message;
    return llmResponse;
}

module.exports = doCall;