#include <iostream>
using namespace std;

int f2(int x) {
    if (x < 10)
        return 2 * x;
    else if (x < 2)   // dead code
        return -x;
    else
        return 2 * x;
}

int main() {
    int testCases[] = {5, 12, 10};
    for (int i = 0; i < 3; i++) {
        int x = testCases[i];
        cout << "Test " << i+1 << " (x=" << x << "): "
             << f2(x) << endl;
    }
    return 0;
}
