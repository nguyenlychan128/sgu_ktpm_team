#include <iostream>
using namespace std;

int f1(int x) {
    if (x > 10)
        return 2 * x;
    else
        return -x;
}

int main() {
    int testCases[] = {12, 8, 10};
    for (int i = 0; i < 3; i++) {
        int x = testCases[i];
        cout << "Test " << i+1 << " (x=" << x << "): "
             << f1(x) << endl;
    }
    return 0;
}
