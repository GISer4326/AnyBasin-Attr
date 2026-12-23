const webpack = require('webpack');

module.exports = {
    // Relative asset paths, so the built site can be served under /anybasin/.
    publicPath: './',
    assetsDir: "static",
    devServer: {
        port: 8888,
        watchOptions: {
            ignored: /node_modules/,
        },
        proxy: {
            // Local backend uses context-path /. The browser calls /api/...,
            // and this proxy removes /api before forwarding to port 8083.
            '/api': {
                target: 'http://localhost:8083/',
                changeOrigin: true,
                pathRewrite: { '^/api': '' }
            },
            '/gisapi': {
                target: 'http://localhost:8083/',
                changeOrigin: true,
                pathRewrite: { '^/gisapi': '' }
            },
            // Local GeoServer. Change the port if your GeoServer is not on 7071.
            '/geoserver': {
                target: 'http://127.0.0.1:7071',
                changeOrigin: true
            }
        }
    },
    configureWebpack: {
        plugins: [
            new webpack.ProvidePlugin({
                $:"jquery",
                jQuery:"jquery",
                "windows.jQuery":"jquery"
            }),
        ]
    },

}
