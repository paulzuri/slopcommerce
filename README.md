# Admin Dashboard - Product Management

Simple admin dashboard built with React, AWS Lambda, API Gateway, and DynamoDB.

## Project Structure

```
ecommercev2/
├── frontend/           # React application
│   ├── src/
│   │   ├── App.js     # Main component
│   │   ├── App.css    # Styles
│   │   └── config.js  # API configuration
│   └── package.json
│
├── lambda/            # Lambda functions
│   ├── createProduct.js
│   ├── getAllProducts.js
│   ├── getProduct.js
│   ├── updateProduct.js
│   ├── deleteProduct.js
│   └── package.json
│
└── DEPLOYMENT.md      # Step-by-step deployment guide
```

## Features

- ✅ Create new products
- ✅ View all products
- ✅ Edit existing products
- ✅ Delete products
- ✅ Responsive design
- ✅ Real-time notifications

## Technology Stack

- **Frontend**: React 18
- **Backend**: AWS Lambda (Node.js)
- **Database**: DynamoDB
- **API**: API Gateway (REST)
- **Hosting**: S3 + CloudFront

## Local Development

### Frontend
```bash
cd frontend
npm install
npm start
```

The app runs on `http://localhost:3000`

**Note**: You need to deploy the backend first and update the API URL in `src/config.js`

### Lambda Functions
```bash
cd lambda
npm install
```

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for complete step-by-step AWS deployment instructions.

### Quick Deploy Steps:
1. Create DynamoDB table
2. Create and deploy 5 Lambda functions
3. Set up API Gateway
4. Build and upload React app to S3
5. (Optional) Configure CloudFront

## Environment Variables

### Frontend (.env)
```
REACT_APP_API_URL=https://YOUR-API-ID.execute-api.YOUR-REGION.amazonaws.com/prod
```

### Lambda (Set in AWS Console)
```
TABLE_NAME=Products
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products` | Create product |
| GET | `/products` | Get all products |
| GET | `/products/{id}` | Get single product |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

## Cost

Running this on AWS Free Tier should cost **$0-5/month** for low traffic.

## License

MIT
