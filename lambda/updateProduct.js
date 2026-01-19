const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, UpdateCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const dynamoDB = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME || 'Products';

exports.handler = async (event) => {
  console.log('Event:', JSON.stringify(event));

  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: JSON.stringify({ message: 'OK' }) };
  }

  try {
    const productId = event.pathParameters?.id;
    const body = JSON.parse(event.body);

    if (!productId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Product ID required' })
      };
    }

    let updateExpression = 'SET updatedAt = :updatedAt';
    const expressionAttributeValues = {
      ':updatedAt': new Date().toISOString()
    };
    const expressionAttributeNames = {};

    if (body.name) {
      updateExpression += ', #name = :name';
      expressionAttributeValues[':name'] = body.name;
      expressionAttributeNames['#name'] = 'name';
    }

    if (body.description !== undefined) {
      updateExpression += ', description = :description';
      expressionAttributeValues[':description'] = body.description;
    }

    if (body.price !== undefined) {
      updateExpression += ', price = :price';
      expressionAttributeValues[':price'] = parseFloat(body.price);
    }

    if (body.stock !== undefined) {
      updateExpression += ', stock = :stock';
      expressionAttributeValues[':stock'] = parseInt(body.stock);
    }

    if (body.image !== undefined) {
      updateExpression += ', image = :image';
      expressionAttributeValues[':image'] = body.image;
    }

    const data = await dynamoDB.send(new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { id: productId },
      UpdateExpression: updateExpression,
      ExpressionAttributeValues: expressionAttributeValues,
      ExpressionAttributeNames: Object.keys(expressionAttributeNames).length > 0 ? expressionAttributeNames : undefined,
      ReturnValues: 'ALL_NEW'
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ message: 'Product updated', product: data.Attributes })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
