import dotenv from 'dotenv';
dotenv.config();

import { SuiClient } from '@mysten/sui.js/client';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
import { TransactionBlock } from '@mysten/sui.js/transactions';

const PACKAGE_ID = '0x38bb8ada63bb70b40833001223ee17989283f6127afd84a9709f0cd1ca48ae15'; 
const SHARED_OBJECT_ID = '0x1d73fe2c379fed3ffea959fbdfe024147642cbcef393b1f90daea92b9da41553';

const privateKey = process.env.SUI_PRIVATE_KEY || 'ANoPORmdS+6ZOARmfWBFS6JGxq2/CO6Djh3sXfRQ+VwN';

let keypair: Ed25519Keypair;
try {
  const decodedKey = Buffer.from(privateKey, 'base64');
  let keyBytes: Buffer;
  if (decodedKey.length === 33 && decodedKey[0] === 0) {
    keyBytes = decodedKey.slice(1); 
  } else if (decodedKey.length === 32) {
    keyBytes = decodedKey;
  } else {
    throw new Error(`Invalid key length: ${decodedKey.length} bytes. Expected 32 or 33 bytes.`);
  }

  keypair = Ed25519Keypair.fromSecretKey(new Uint8Array(keyBytes));

} catch (error) {
  console.error('Error creating keypair:', error);
  process.exit(1);
}

const client = new SuiClient({ url: 'https://fullnode.devnet.sui.io:443' });

const address = keypair.getPublicKey().toSuiAddress();
console.log('Your Sui address:', address);

async function addString(stringValue: string) {
  const tx = new TransactionBlock();
  tx.moveCall({
    target: `${PACKAGE_ID}::passout::add_string`,
    arguments: [
      tx.object(SHARED_OBJECT_ID),
      tx.pure.string(stringValue)
    ]
  });

  const result = await client.signAndExecuteTransactionBlock({
    signer: keypair,
    transactionBlock: tx,
    options: { showEvents: true }
  });

  console.log('Transaction successful!');
  console.log('Digest:', result.digest);
  return result;
}

async function deleteString(stringValue: string) {
  const tx = new TransactionBlock();
  tx.moveCall({
    target: `${PACKAGE_ID}::passout::delete_string`,
    arguments: [
      tx.object(SHARED_OBJECT_ID),
      tx.pure.string(stringValue)
    ]
  });

  const result = await client.signAndExecuteTransactionBlock({
    signer: keypair,
    transactionBlock: tx,
    options: { showEvents: true }
  });

  console.log('Transaction successful!');
  console.log('Digest:', result.digest);

  if (result.events) {
    for (const event of result.events) {
      if ('type' in event && typeof event.type === 'string') {
        if (event.type.includes('StringDeleted')) {
          console.log('String was found and deleted successfully!');
        } else if (event.type.includes('StringNotFound')) {
          console.log('String was not found in store.');
        }
      }
    }
  }

  return result;
}

export { addString, deleteString };
