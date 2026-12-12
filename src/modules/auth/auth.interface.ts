export interface ISignupUser{

    name:string,
    email:string,
    password:string,
    role?:string

}


export interface ISigninUser{
    email:string,
    password:string,
    role?:string
}