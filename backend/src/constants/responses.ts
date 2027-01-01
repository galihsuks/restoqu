export const responses = {
    VALIDATION_ERROR: [422, "Please check the information you entered."],
    BAD_REQUEST: [400, "We couldn't read your request."],
    UNAUTHORIZED: [401, "Please sign in again."],
    INVALID_CREDENTIALS: [401, "The email or password you entered is incorrect."],
    FORBIDDEN: [403, "You don't have permission to do that."],
    NOT_FOUND: [404, "We couldn't find what you requested."],
    CONFLICT: [409, "This record already exists or has changed. Please refresh and try again."],
    INVALID_IMAGE: [422, "Please upload a JPEG, PNG or WebP image up to 5 MB."],
    INTERNAL_SERVER_ERROR: [500, "Something went wrong. Please try again later."],
    UNAVAILABLE: [503, "The database is unavailable. Please try again later."],
    HEALTH_CHECKED: [200, "The service is ready."],
    REGISTER_SUCCESS: [201, "Your account has been created."],
    LOGIN_SUCCESS: [200, "You've signed in successfully."],
    LOGOUT_SUCCESS: [200, "You've signed out."],
    SESSION_REFRESHED: [200, "Your session has been refreshed."],
    PROFILE_UPDATED: [200, "Your account has been updated."],
    PASSWORD_INCORRECT: [422, "Your current password is incorrect."],
    EMAIL_TAKEN: [409, "This email address is already in use."],
    PROFILE_RETRIEVED: [200, "Here are your account details."],
    CART_RETRIEVED: [200, "Here are the items in your cart."],
    CART_UPDATED: [200, "Your cart has been updated."],
    INSUFFICIENT_STOCK: [409, "Stock has changed. Check the available quantities in your cart."],
    CART_EMPTY: [422, "Add a product to your cart before checking out."],
    ORDER_CREATED: [201, "Your order has been placed."],
    ORDERS_RETRIEVED: [200, "Orders retrieved successfully."],
    ORDER_RETRIEVED: [200, "Here are the order details."],
    ORDER_STATUS_UPDATED: [200, "The order status has been updated."],
    PAYMENT_SUBMITTED: [200, "Your payment is awaiting verification."],
    INVOICE_RETRIEVED: [200, "Here are the invoice details."],
    REGIONS_RETRIEVED: [200, "Regions retrieved successfully."],
    LOG_FILE_DELETED: [200, "Log file deleted."],
    LOG_FILE_MISSING: [404, "No log file exists for this date."],
    LOGS_RETRIEVED: [200, "Logs retrieved successfully."],
    PRODUCT_CODE_TAKEN: [409, "This product code is already in use. Choose another code."],
    PRODUCT_CODE_GENERATED: [200, "Product code generated successfully."],
    PRODUCT_CREATED: [201, "Product created successfully."],
    PRODUCT_UPDATED: [200, "Product updated successfully."],
    PRODUCT_DELETED: [200, "Product deleted successfully."],
    PRODUCT_RETRIEVED: [200, "Product retrieved successfully."],
    CATEGORY_CREATED: [201, "Category created successfully."],
    CATEGORY_UPDATED: [200, "Category updated successfully."],
    CATEGORY_DELETED: [200, "Category deleted successfully."],
    CATEGORY_RETRIEVED: [200, "Category retrieved successfully."],
    TAG_CREATED: [201, "Tag created successfully."],
    TAG_UPDATED: [200, "Tag updated successfully."],
    TAG_DELETED: [200, "Tag deleted successfully."],
    TAG_RETRIEVED: [200, "Tag retrieved successfully."],
    ADDRESS_CREATED: [201, "Address created successfully."],
    ADDRESS_UPDATED: [200, "Address updated successfully."],
    ADDRESS_DELETED: [200, "Address deleted successfully."],
    ADDRESS_RETRIEVED: [200, "Address retrieved successfully."],
} as const;

export type Code = keyof typeof responses;
export class AppError extends Error {
    constructor(readonly code: Code) {
        super(responses[code][1]);
    }
}

export function found<T>(item: T): NonNullable<T> {
    if (item == null) throw new AppError("NOT_FOUND");
    return item;
}
