import boto3
from botocore.exceptions import ClientError
import json
import requests
import sys
import os

def get_secret(secret_name, region_name='us-east-1'):
    web_identity_token = None
    with open(os.getenv("AWS_WEB_IDENTITY_TOKEN_FILE"), 'r') as content_file:
        web_identity_token = content_file.read()    
    credentials = boto3.client('sts').assume_role_with_web_identity(
        RoleArn=os.getenv('AWS_ROLE_ARN'),
        RoleSessionName='assume-role',
        WebIdentityToken=web_identity_token
    )
    session = boto3.session.Session(
        aws_access_key_id=credentials['Credentials']['AccessKeyId'],
        aws_secret_access_key=credentials['Credentials']['SecretAccessKey'],
        aws_session_token=credentials['Credentials']['SessionToken']        
    )
    client = session.client(
        service_name='secretsmanager',
        region_name=region_name
    )
    try:
        response = client.get_secret_value(SecretId=secret_name)
    except ClientError as e:
        print("Error occurred:", e)
        return None
    else:
        if 'SecretString' in response:
            secret = response['SecretString']
        else:
            import base64
            secret = base64.b64decode(response['SecretBinary'])
        return secret

def update_envs_on_vercel(envs):
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {token}'
    }
    payload = []
    for key in envs.keys():
        payload.append({
            'key': key,
            'value': envs[key],
            "type": "plain",
            "target": [
                "preview",
                "development",
                "production"
            ]
        })
    json_payload = json.dumps(payload)
    url = f'https://api.vercel.com/v10/projects/{project_id}/env?teamId={team_id}&upsert=true'

    response = requests.post(url, headers=headers, data=json_payload)

    print(response.text)

secret_name = sys.argv[1]
token = sys.argv[2]
project_id = sys.argv[3]
team_id = sys.argv[4]
secret_value = get_secret(secret_name)
secret_value = json.loads(secret_value)
update_envs_on_vercel(secret_value)