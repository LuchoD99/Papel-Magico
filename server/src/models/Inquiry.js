import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 100,
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 150,
        },

        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            default: null,
        },

        message: {
            type: String,
            required: true,
            trim: true,
            minlength: 10,
            maxlength: 2000,
        },

        status: {
            type: String,
            enum: ['pending', 'contacted', 'closed'],
            default: 'pending',
        },
    },
    {
        timestamps: true,
    },
);

const Inquiry = mongoose.model('Inquiry', inquirySchema);

export default Inquiry;
