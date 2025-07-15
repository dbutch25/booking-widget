export const createUserMutation = `mutation CreateClient($firstName:String, $lastName:String, $phoneNumber:PhoneNumber, $email:Email){
    createClient(input: {
        firstName: $firstName,
        lastName: $lastName,
        mobilePhone: $phoneNumber,
        email: $email
    }) {
        client {
            id
        }
    }
}`
