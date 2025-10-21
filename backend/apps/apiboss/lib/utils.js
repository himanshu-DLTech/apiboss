exports.getplugin = (pluginName) => {
    return require(`${APPCONSTANTS.PLUGINS_DIR}/${pluginName}/${pluginName}.js`);
}