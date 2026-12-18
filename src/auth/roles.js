export function homePathFor(role)
{
    return role === 'ADMIN' ? '/dashboard' : '/my-pay'
}