# Admin Dashboard - AWS Deployment Guide

## Project Overview
Simple admin dashboard with React frontend, Lambda functions, API Gateway, and DynamoDB.

## Architecture
```
React Frontend (S3 + CloudFront)
    ↓
API Gateway
    ↓
Lambda Functions → DynamoDB
```

---

## Phase 1: DynamoDB Setup

### 1. Create DynamoDB Table
1. Go to **AWS Console** → **DynamoDB**
2. Click **Create table**
3. Configure:
   - **Table name**: `Products`
   - **Partition key**: `id` (String)
4. Keep default settings
5. Click **Create table**

---

## Phase 2: Create Lambda Functions

### 1. Prepare Lambda Deployment Package
On your local machine:
```bash
cd lambda
npm install
```

Create ZIP files for each function:
```bash
# Windows PowerShell
Compress-Archive -Path createProduct.js, node_modules, package.json -DestinationPath createProduct.zip
Compress-Archive -Path getAllProducts.js, node_modules, package.json -DestinationPath getAllProducts.zip
Compress-Archive -Path getProduct.js, node_modules, package.json -DestinationPath getProduct.zip
Compress-Archive -Path updateProduct.js, node_modules, package.json -DestinationPath updateProduct.zip
Compress-Archive -Path deleteProduct.js, node_modules, package.json -DestinationPath deleteProduct.zip
```

### 2. Create IAM Role for Lambda
1. Go to **IAM** → **Roles** → **Create role**
2. Select **AWS service** → **Lambda**
3. Attach policies:
   - `AWSLambdaBasicExecutionRole`
   - Create custom policy for DynamoDB:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:GetItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem",
        "dynamodb:Scan"
      ],
      "Resource": "arn:aws:dynamodb:YOUR-REGION:YOUR-ACCOUNT-ID:table/Products"
    }
  ]
}
```
4. Name it: `LambdaProductsRole`

### 3. Create Lambda Functions
For **each** function (createProduct, getAllProducts, getProduct, updateProduct, deleteProduct):

1. Go to **Lambda** → **Create function**
2. **Author from scratch**
3. Configure:
   - **Function name**: `createProduct` (use respective name)
   - **Runtime**: Node.js 18.x or later
   - **Permissions**: Use existing role → `LambdaProductsRole`
4. Click **Create function**
5. **Upload** the corresponding ZIP file
6. **Environment variables**:
   - Key: `TABLE_NAME`, Value: `Products`
7. Click **Deploy**

Repeat for all 5 functions.

---

## Phase 3: API Gateway Setup

### 1. Create REST API
1. Go to **API Gateway** → **Create API**
2. Choose **REST API** → **Build**
3. **New API**
4. **API name**: `ProductsAPI`
5. Click **Create API**

### 2. Create Resources and Methods

#### Create `/products` resource:
1. Actions → **Create Resource**
2. **Resource Name**: `products`
3. **Enable CORS**: ✓
4. Click **Create Resource**

#### Add POST method (Create Product):
1. Select `/products` → Actions → **Create Method** → **POST**
2. **Integration type**: Lambda Function
3. **Lambda Function**: `createProduct`
4. Click **Save**
5. Click **Enable CORS** (Actions menu)

#### Add GET method (Get All Products):
1. Select `/products` → Actions → **Create Method** → **GET**
2. **Integration type**: Lambda Function
3. **Lambda Function**: `getAllProducts`
4. Click **Save**

#### Create `/products/{id}` resource:
1. Select `/products` → Actions → **Create Resource**
2. **Resource Name**: `{id}`
3. Click **Create Resource**

#### Add GET method (Get Single Product):
1. Select `/products/{id}` → Actions → **Create Method** → **GET**
2. **Lambda Function**: `getProduct`

#### Add PUT method (Update Product):
1. Select `/products/{id}` → Actions → **Create Method** → **PUT**
2. **Lambda Function**: `updateProduct`

#### Add DELETE method (Delete Product):
1. Select `/products/{id}` → Actions → **Create Method** → **DELETE**
2. **Lambda Function**: `deleteProduct`

### 3. Enable CORS
1. Select each resource (`/products` and `/products/{id}`)
2. Actions → **Enable CORS**
3. Click **Enable CORS and replace existing CORS headers**

### 4. Deploy API
1. Actions → **Deploy API**
2. **Deployment stage**: `[New Stage]`
3. **Stage name**: `prod`
4. Click **Deploy**
5. **Copy the Invoke URL** (e.g., `https://abc123.execute-api.us-east-1.amazonaws.com/prod`)

---

## Phase 4: Deploy Frontend to S3

### 1. Build React App
```bash
cd frontend
npm install
```

Update [config.js](frontend/src/config.js) with your API Gateway URL:
```javascript
export const API_URL = 'https://YOUR-API-ID.execute-api.YOUR-REGION.amazonaws.com/prod';
```

Build the app:
```bash
npm run build
```

### 2. Create S3 Bucket
1. Go to **S3** → **Create bucket**
2. **Bucket name**: `admin-dashboard-yourname` (must be globally unique)
3. **Region**: Same as your other resources
4. **Uncheck** "Block all public access"
5. Click **Create bucket**

### 3. Upload Build Files
1. Select your bucket
2. Click **Upload**
3. Upload all files from `frontend/build` folder
4. Click **Upload**

### 4. Configure Static Website Hosting
1. Go to bucket **Properties**
2. Scroll to **Static website hosting**
3. Click **Edit**
4. **Enable**
5. **Index document**: `index.html`
6. **Error document**: `index.html`
7. Click **Save changes**
8. Note the **Bucket website endpoint**

### 5. Set Bucket Policy
1. Go to **Permissions** → **Bucket Policy**
2. Add:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
    }
  ]
}
```
3. Replace `YOUR-BUCKET-NAME`
4. Click **Save**

---

## Phase 5: (Optional) CloudFront Distribution

### 1. Create Distribution
1. Go to **CloudFront** → **Create Distribution**
2. **Origin domain**: Select your S3 bucket
3. **Viewer protocol policy**: Redirect HTTP to HTTPS
4. **Default root object**: `index.html`
5. Click **Create distribution**
6. Wait 5-10 minutes for deployment
7. Use the **Distribution domain name** to access your app

---

## Testing

### 1. Test Lambda Functions
Go to each Lambda function → **Test** tab → Create test event with sample data

### 2. Test API Gateway
Use the API Gateway console test feature or Postman

### 3. Test Frontend
Open your S3 website URL or CloudFront URL

---

## Costs Estimate (Monthly)

- **DynamoDB**: Free tier (25 GB storage, 25 WCU, 25 RCU)
- **Lambda**: Free tier (1M requests, 400,000 GB-seconds)
- **API Gateway**: Free tier (1M requests/month for 12 months)
- **S3**: ~$0.023/GB storage + requests
- **CloudFront**: Free tier (1 TB data transfer out for 12 months)

**Total for low traffic**: ~$0-5/month

---

## API Endpoints

```
POST   /prod/products          - Create product
GET    /prod/products          - Get all products
GET    /prod/products/{id}     - Get single product
PUT    /prod/products/{id}     - Update product
DELETE /prod/products/{id}     - Delete product
```

---

## Troubleshooting

### CORS Errors
- Ensure CORS is enabled on all API Gateway methods
- Check Lambda function headers include CORS headers

### Lambda Errors
- Check CloudWatch Logs (Lambda → Monitor → View logs in CloudWatch)
- Verify IAM role has DynamoDB permissions
- Ensure TABLE_NAME environment variable is set

### Frontend Not Loading
- Check S3 bucket policy is public
- Verify static website hosting is enabled
- Check browser console for API URL errors

---

## Next Steps

- Add authentication (Cognito)
- Add image upload (S3)
- Set up custom domain (Route 53)
- Add CloudWatch alarms
- Implement caching (ElastiCache)
