require('dotenv').config();
const { SuiClient } = require('@mysten/sui.js/client');
const { Ed25519Keypair } = require('@mysten/sui.js/keypairs/ed25519');
const { TransactionBlock } = require('@mysten/sui.js/transactions');

const PACKAGE_ID = '0x19fc19303ebc28e34a74dc9647d829d7514ffc79678bed05dccbfa6020020fc5'; 
const SHARED_OBJECT_ID = '0x805c339aa26a46942dac3c412887bb5f7b28e04e0f069a74828119491f10c360';

const privateKey = process.env.SUI_PRIVATE_KEY || 'ANoPORmdS+6ZOARmfWBFS6JGxq2/CO6Djh3sXfRQ+VwN';

let keypair;
try {
  const decodedKey = Buffer.from(privateKey, 'base64');

  let keyBytes;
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
  console.error('\nPlease check your private key format.');
  process.exit(1);
}

const client = new SuiClient({ url: 'https://fullnode.devnet.sui.io:443' });

const address = keypair.getPublicKey().toSuiAddress();

async function addString(stringValue) {
  //console.log(`Adding string: "${stringValue}"`);
  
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

  //console.log('Transaction successful');
  //console.log('Digest:', result.digest);

  return result;
}


async function deleteString(stringValue) {
  //console.log(`Attempting to delete string : "${stringValue}"`);
  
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

  //console.log('Transaction successful');
  //console.log('Digest:', result.digest);
  return result;
}

/*
async function main() {
  try {
    const hash = "example-hash-from-server";

    await addString(hash);
    console.log("\n");

    await deleteString(hash);
    console.log("\n");

    await deleteString(hash);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

main();
*/
module.exports = { addString, deleteString };
