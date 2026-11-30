import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 100,
        },

        description: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 2000,
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: true,
        },

        pricingType: {
            type: String,
            enum: ['fixed', 'quote'],
            default: 'quote',
        },

        price: {
            type: Number,
            min: 0,
            required: function () {
                return this.pricingType === 'fixed';
            },
            validate: {
                validator: function (value) {
                    return this.pricingType === 'fixed' || value === undefined;
                },
                message:
                    'Los productos a cotizar no deben tener un precio fijo',
            },
        },

        images: {
            type: [
                {
                    url: {
                        type: String,
                        required: true,
                        trim: true,
                    },
                    publicId: {
                        type: String,
                        required: true,
                        trim: true,
                    },
                },
            ],
            default: [],
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    },
);

const Product = mongoose.model('Product', productSchema);

export default Product;
