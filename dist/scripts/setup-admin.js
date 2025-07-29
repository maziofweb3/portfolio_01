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
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
// Load environment variables from .env FIRST, before any other imports
dotenv.config({ path: path.join(process.cwd(), '.env') });
// Now import other modules after environment variables are loaded
const mongodb_1 = __importDefault(require("../lib/mongodb"));
const User_1 = require("../lib/models/User");
async function setupAdmin() {
    await (0, mongodb_1.default)();
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) {
        console.error('Please set ADMIN_EMAIL and ADMIN_PASSWORD in your .env file');
        process.exit(1);
    }
    try {
        // Type assertion to fix the TypeScript error
        const existingUser = await User_1.User.findOne({ email: adminEmail });
        if (existingUser) {
            console.log('Admin user already exists');
            return;
        }
        const admin = new User_1.User({
            email: adminEmail,
            password: adminPassword,
            role: 'admin'
        });
        await admin.save();
        console.log('Admin user created successfully');
    }
    catch (error) {
        console.error('Error creating admin user:', error);
    }
}
setupAdmin();
