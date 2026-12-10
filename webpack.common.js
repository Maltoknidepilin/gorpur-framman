const webpack = require("webpack")
const path = require("path")
const Dotenv = require("dotenv")
const CopyWebpackPlugin = require("copy-webpack-plugin")
const HtmlWebpackPlugin = require("html-webpack-plugin")
const fs = require("fs")

// Read .env into process.env
Dotenv.config()

// Read config dir
let korpConfigDir = "app"
if (process.env.KORP_CONFIG_DIR) {
    korpConfigDir = process.env.KORP_CONFIG_DIR
    console.info(`✅ Config directory found via KORP_CONFIG_DIR: "${korpConfigDir}"`)
} else {
    try {
        korpConfigDir = require("./run_config.json").configDir
        console.info(`✅ Config directory found: "${korpConfigDir}"`)
    } catch (e) {
        console.warn(`⚠️ Warning: No KORP_CONFIG_DIR or run_config.json.configDir found, falling back to "app"`)
    }
}

const configYmlPath = path.resolve(korpConfigDir, "config.yml")
const configuredAboutPath = path.resolve(korpConfigDir, "about.yml")
const aboutContentPath = fs.existsSync(configuredAboutPath)
    ? configuredAboutPath
    : path.resolve(__dirname, "app/about.yml")
const modesDir = path.resolve(korpConfigDir, "modes")
const customDir = path.resolve(korpConfigDir, "custom")

if (!fs.existsSync(configYmlPath)) {
    console.warn(`⚠️ Warning: Configuration file not found: ${configYmlPath}`)
    console.warn(`   Create it with: cp ${path.resolve("app", "config.yml.example")} ${configYmlPath}`)
}

if (!fs.existsSync(modesDir)) {
    console.warn(`⚠️ Warning: Modes directory not found: ${modesDir}`)
    console.warn(`   Create it with: mkdir -p ${modesDir}`)
}

if (!fs.existsSync(customDir)) {
    console.warn(`⚠️ Warning: Custom directory not found: ${customDir}`)
    console.warn(`   Create it with: mkdir -p ${customDir}`)
}

module.exports = {
    resolve: {
        extensions: [".ts", "..."],
        alias: {
            jquery: path.resolve(__dirname, "node_modules/jquery/src/jquery"),
            korp_config: path.resolve(korpConfigDir, "config.yml"),
            korp_about: aboutContentPath,
            custom: path.resolve(korpConfigDir, "custom/"),
            modes: path.resolve(korpConfigDir, "modes/"),
            "@": path.resolve(__dirname, "app/scripts"),
        },
    },
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: {
                    loader: "ts-loader",
                    options: {
                        configFile: path.resolve(__dirname, "tsconfig.json"),
                    },
                },
                exclude: /node_modules/,
            },
            {
                test: /\.html$/,
                use: [
                    {
                        loader: "html-loader",
                        options: {
                            minimize: {
                                caseSensitive: true,
                                collapseWhitespace: true,
                                conservativeCollapse: false,
                                keepClosingSlash: true,
                                minifyCSS: true,
                                minifyJS: true,
                                removeComments: true,
                                removeRedundantAttributes: true,
                                removeScriptTypeAttributes: true,
                                removeStyleLinkTypeAttributes: true,
                            },
                            esModule: false,
                        },
                    },
                ],
            },
            {
                test: /\.(jpe?g|svg|png|gif|ico|eot|ttf|woff2|otf|woff?)(\?v=\d+\.\d+\.\d+)?$/i,
                type: "asset/resource",
            },
            {
                test: /\.css$/,
                use: [{ loader: "style-loader" }, { loader: "css-loader" }],
            },
            {
                test: /\.scss$/,
                use: [
                    "style-loader", // creates style nodes from JS strings
                    {
                        loader: "css-loader",
                        options: {
                            sourceMap: process.env.NODE_ENV !== "production",
                        },
                    },
                    {
                        loader: "postcss-loader",
                        options: {
                            // plugins: () => [require("tailwindcss"), require("autoprefixer")],
                            // sourceMap: process.env.NODE_ENV !== "production",
                        },
                    },
                    {
                        loader: "sass-loader",
                        options: {
                            sourceMap: process.env.NODE_ENV !== "production",
                            // sourceMapContents: false
                        },
                    },
                ],
            },
            {
                test: /\.ya?ml$/,
                use: "yaml-loader",
            },
            {
                test: /\.peggy$/,
                use: {
                    loader: "@rocket.chat/peggy-loader",
                    options: {
                        format: "es",
                    },
                },
            },
        ],
    },
    plugins: [
        // Create index.html with a dynamic reference to index.(hash).js
        new HtmlWebpackPlugin({
            /** @see https://github.com/jantimon/html-webpack-plugin#writing-your-own-templates */
            template: "app/index.html",
        }),
        new webpack.ProvidePlugin({
            $: "jquery",
            jQuery: "jquery",
        }),
        new webpack.IgnorePlugin({
            resourceRegExp: /^\.\/locale$/,
            contextRegExp: /moment$/,
        }),
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: "app/img/raven_simple.svg",
                    to: "img",
                },
                {
                    from: "app/img/apple-touch-icon.png",
                    to: "img",
                },
                {
                    from: korpConfigDir + "/modes/*mode.js",
                    to: "modes/[name][ext]",
                    noErrorOnMissing: true,
                },
                {
                    from: korpConfigDir + "/modes/*html",
                    to: "modes/[name][ext]",
                    noErrorOnMissing: true,
                },
                {
                    from: "app/translations/angular-locale_*.js",
                    to: "translations/[name].[fullhash][ext]",
                },
                {
                    from: "app/markup/msdtags.html",
                    to: "markup",
                },
                {
                    from: "app/translations/locale-*.json",
                    to: "translations/[name].[fullhash][ext]",
                },
                {
                    from: korpConfigDir + "/translations/*",
                    to: "translations/[name].[fullhash][ext]",
                },
                {
                    // Copy images in the configuration, adding a hash
                    // to avoid over-caching if the image is changed
                    from: korpConfigDir + "/img/*",
                    to: "img/[name].[fullhash][ext]",
                    noErrorOnMissing: true,
                },
            ],
        }),
        new webpack.EnvironmentPlugin({
            // Values here are defaults, in case the named variable is undefined
            // See https://webpack.js.org/plugins/environment-plugin/
            // Using our own variable instead of NODE_ENV, since NODE_ENV should really only be "development" or "production"
            ENVIRONMENT: "development", // Can be: "development", "staging" or "production"
            KORP_BACKEND_URL: "",
        }),
    ],
    ignoreWarnings: [
        (e) => e.message.includes("Can't resolve 'custom"),
        (e) => e.message.includes("Can't resolve 'modes"),
    ],
    entry: {
        index: "./app/index.ts",
        worker: "./app/scripts/statistics/statistics_worker.ts",
    },
    output: {
        filename: "[name].[contenthash].js",
        path: path.resolve(__dirname, "dist"),
        globalObject: "this",
        clean: true,
    },
    optimization: {
        splitChunks: {
            cacheGroups: {
                // Vendor modules change less often, so clients can cache this chunk between releases.
                vendor: {
                    test: /[\\/]node_modules[\\/]/,
                    chunks: "all",
                },
            },
        },
    },
}
